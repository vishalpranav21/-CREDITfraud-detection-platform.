import _ from 'lodash';

// This function analyses the dataset and generates answers for all questions
export const generateInsights = (data, mapping, modelMetrics) => {
    try {
        if (!data || data.length === 0) return null;

        // Fallback mapping if missing
        const target = mapping?.target || 'Class';
        const amount = mapping?.amount || 'Amount';
        const time = mapping?.time || 'Time';

        const totalRows = data.length;

        // Dynamic filtering with robust type checking
        const fraudData = data.filter(d => {
            const val = d[target];
            return val == 1 || val === '1' || String(val).toLowerCase() === 'yes' || String(val).toLowerCase() === 'true';
        });
        const legitData = data.filter(d => {
            const val = d[target];
            return val != 1 && val !== '1' && String(val).toLowerCase() !== 'yes' && String(val).toLowerCase() !== 'true';
        });

        const fraudCount = fraudData.length;
        const fraudRate = totalRows > 0 ? ((fraudCount / totalRows) * 100).toFixed(3) : "0";


        // --- Time Analysis ---
        let durationHours = "Unknown";
        let fraudHours = [];
        let peakFraudHourStr = "N/A";
        let peakFraudPercent = 0;

        if (time && data[0] && data[0][time] !== undefined) {
            const maxTime = _.maxBy(data, d => Number(d[time]))?.[time] || 0;
            const minTime = _.minBy(data, d => Number(d[time]))?.[time] || 0;
            durationHours = ((maxTime - minTime) / 3600).toFixed(1);

            // Helper for heatmap data (Hour of day)
            const getHourDistribution = (dataset) => {
                const hours = new Array(24).fill(0);
                dataset.forEach(d => {
                    const t = Number(d[time]);
                    if (!isNaN(t)) {
                        const hour = Math.floor((t % 86400) / 3600);
                        if (hours[hour] !== undefined) hours[hour]++;
                    }
                });
                return hours.map((count, i) => ({ hour: i, count }));
            };

            fraudHours = getHourDistribution(fraudData);
            const totalFraud = _.sumBy(fraudHours, 'count') || 1;
            const peakFraudHour = _.maxBy(fraudHours, 'count');
            if (peakFraudHour) {
                peakFraudHourStr = `${peakFraudHour.hour}:00 - ${peakFraudHour.hour + 1}:00`;
                peakFraudPercent = ((peakFraudHour.count / totalFraud) * 100).toFixed(1);
            }
        }


        // --- Amount Analysis ---
        let avgFraudAmount = 0;
        let avgLegitAmount = 0;

        if (amount && data[0] && data[0][amount] !== undefined) {
            avgFraudAmount = _.meanBy(fraudData, d => Number(d[amount])) || 0;
            avgLegitAmount = _.meanBy(legitData, d => Number(d[amount])) || 0;
        }

        // --- Feature Analysis (From ML Metrics) ---
        let topFeatures = [];
        if (modelMetrics && modelMetrics.featureImportance) {
            topFeatures = modelMetrics.featureImportance.slice(0, 3);
        }

        return {
            overview: [
                {
                    q: "How many total transactions are present?",
                    a: `${totalRows.toLocaleString()} transactions`,
                    insight: "Sufficient data size for reliable analysis."
                },
                {
                    q: "What is the time span covered?",
                    a: `${durationHours} hours`,
                    insight: time ? "Based on mapped Time column." : "Time column not mapped."
                },
                {
                    q: "What is the primary target?",
                    a: `Column: "${target}"`,
                    insight: "Model learned to predict this field."
                }
            ],
            fraudPatterns: [
                {
                    q: "What is the fraud rate?",
                    a: `${fraudRate}% (${fraudCount} cases)`,
                    insight: Number(fraudRate) < 1 ? "Highly imbalanced dataset." : "Balanced or high-fraud dataset."
                },
                {
                    q: "Peak fraud hours?",
                    a: peakFraudHourStr,
                    insight: time ? `Concentration of ${peakFraudPercent}% of fraud.` : "Time column not mapped."
                },
                {
                    q: "Fraudulent Amount Average?",
                    a: amount ? `$${avgFraudAmount.toFixed(2)} vs $${avgLegitAmount.toFixed(2)}` : "N/A",
                    insight: amount ? (avgFraudAmount > avgLegitAmount ? "Fraudsters attempt higher values." : "Fraudsters treat smaller amounts.") : "Amount not mapped"
                }
            ],
            featureAnalysis: [
                {
                    q: "Which features are most important?",
                    a: topFeatures.map(f => f.name).join(', ') || "Analyzing...",
                    insight: "These columns have the highest predictive power."
                },
                {
                    q: "Top predictor correlation?",
                    a: topFeatures[0] ? `${(Number(topFeatures[0].value) * 100).toFixed(1)}% importance` : "N/A",
                    insight: "The model relies heavily on this single feature."
                }
            ],
            charts: {
                fraudByHour: fraudHours,
                amountComparison: amount ? [
                    { name: 'Legitimate', amount: avgLegitAmount },
                    { name: 'Fraud', amount: avgFraudAmount }
                ] : []
            }
        };
    } catch (error) {
        console.error("Error generating insights:", error);
        return null;
    }
};
