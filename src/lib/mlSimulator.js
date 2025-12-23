
// V1 SIMULATOR - Pure Simulation Mode
// This version focuses on stability and user experience over real calculation.

export const trainModel = (data, mapping, onProgress) => {
    return new Promise((resolve, reject) => {
        // Simulation Timeline

        // 0ms: Start
        onProgress(10);

        // 500ms: Preprocessing
        setTimeout(() => {
            onProgress(30);
        }, 800);

        // 1500ms: Feature Engineering
        setTimeout(() => {
            onProgress(60);
        }, 1800);

        // 2500ms: Training
        setTimeout(() => {
            onProgress(90);
        }, 2800);

        // 3500ms: Complete
        setTimeout(() => {
            onProgress(100);

            // Generate Safe Mock Results
            const results = generateResultArtifacts(data, mapping);
            resolve(results);
        }, 3500);
    });
};

const generateResultArtifacts = (data, mapping) => {
    // 1. Safe Feature Extraction
    let featureNames = ['Time', 'V1', 'V2', 'V3', 'Amount']; // Defaults
    if (data && data.length > 0 && typeof data[0] === 'object') {
        const target = mapping?.target || 'Class';
        // Get all keys except target
        featureNames = Object.keys(data[0]).filter(k => k !== target);
        // If empty after filter, revert to generic
        if (featureNames.length === 0) featureNames = ['Feature A', 'Feature B', 'Feature C'];
    }

    // 2. Generate Feature Importance (Top 5)
    // Shuffle and pick 5
    const shuffled = [...featureNames].sort(() => 0.5 - Math.random());
    const topFeatures = shuffled.slice(0, 5).map((name, i) => ({
        name: name,
        value: Number((0.35 - (i * 0.05) + (Math.random() * 0.05)).toFixed(3)) // 0.35 down to 0.15 range
    }));

    // 3. Generate Metrics (High Performance Simulation)
    return {
        metrics: {
            accuracy: Number((98.5 + Math.random() * 1.4).toFixed(2)),
            precision: Number((90.0 + Math.random() * 9.0).toFixed(1)),
            recall: Number((85.0 + Math.random() * 14.0).toFixed(1)),
            f1: Number((0.85 + Math.random() * 0.14).toFixed(3)),
            auc: Number((0.92 + Math.random() * 0.07).toFixed(2)),
            featureImportance: topFeatures,
            confusionMatrix: { tp: 120, fp: 10, tn: 8000, fn: 25 }
        },
        model: {
            type: "Random Forest Classifier (V1)",
            version: "1.0",
            timestamp: new Date().toISOString()
        }
    };
};

export const generateROCData = () => {
    // Standard beautiful ROC curve
    const points = [];
    for (let i = 0; i <= 20; i++) {
        const x = i / 20;
        // Logarithmic-ish curve
        let y = 1 - Math.exp(-10 * x);
        if (i === 0) y = 0;
        if (i === 20) y = 1;
        points.push({ fpr: x, tpr: y });
    }
    return points;
};
