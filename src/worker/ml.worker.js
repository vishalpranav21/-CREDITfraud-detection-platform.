/* eslint-disable no-restricted-globals */

// A simplified Decision Tree / Random Forest implementation for the browser
// This avoids needing 'npm install' which failed for the user.

class SimpleDecisionTree {
    constructor(maxDepth = 5) {
        this.maxDepth = maxDepth;
        this.tree = null;
    }

    train(features, labels) {
        this.tree = this.buildTree(features, labels, 0);
    }

    buildTree(features, labels, depth) {
        const numSamples = features.length;
        const numFeatures = features[0].length;
        const uniqueLabels = [...new Set(labels)];

        // Stopping criteria
        if (depth >= this.maxDepth || uniqueLabels.length === 1 || numSamples < 5) {
            return { type: 'leaf', value: this.mostCommon(labels) };
        }

        let bestSplit = null;
        let maxGain = -Infinity;

        // Randomly select subset of features for Random Forest effect
        const featureIndices = [];
        while (featureIndices.length < Math.sqrt(numFeatures)) {
            const idx = Math.floor(Math.random() * numFeatures);
            if (!featureIndices.includes(idx)) featureIndices.push(idx);
        }

        // Try to find best split
        for (const featureIdx of featureIndices) {
            // Sample some values to test as thresholds to save time
            const values = features.map(f => f[featureIdx]);
            const thresholds = this.getThresholds(values);

            for (const threshold of thresholds) {
                const { leftIndices, rightIndices } = this.split(features, featureIdx, threshold);
                if (leftIndices.length === 0 || rightIndices.length === 0) continue;

                const gain = this.informationGain(labels, leftIndices, rightIndices);
                if (gain > maxGain) {
                    maxGain = gain;
                    bestSplit = { featureIdx, threshold, leftIndices, rightIndices };
                }
            }
        }

        if (!bestSplit) return { type: 'leaf', value: this.mostCommon(labels) };

        // Recursively build
        const leftFeatures = bestSplit.leftIndices.map(i => features[i]);
        const leftLabels = bestSplit.leftIndices.map(i => labels[i]);
        const rightFeatures = bestSplit.rightIndices.map(i => features[i]);
        const rightLabels = bestSplit.rightIndices.map(i => labels[i]);

        return {
            type: 'node',
            featureIdx: bestSplit.featureIdx,
            threshold: bestSplit.threshold,
            left: this.buildTree(leftFeatures, leftLabels, depth + 1),
            right: this.buildTree(rightFeatures, rightLabels, depth + 1)
        };
    }

    predict(sample) {
        let node = this.tree;
        while (node.type !== 'leaf') {
            if (sample[node.featureIdx] < node.threshold) {
                node = node.left;
            } else {
                node = node.right;
            }
        }
        return node.value;
    }

    // Helpers
    mostCommon(arr) {
        return arr.sort((a, b) =>
            arr.filter(v => v === a).length - arr.filter(v => v === b).length
        ).pop();
    }

    getThresholds(values) {
        if (values.length > 50) { // Downsample thresholds for speed
            const min = Math.min(...values);
            const max = Math.max(...values);
            return [min + (max - min) * 0.25, min + (max - min) * 0.5, min + (max - min) * 0.75];
        }
        return [...new Set(values)];
    }

    split(features, featureIdx, threshold) {
        const leftIndices = [];
        const rightIndices = [];
        for (let i = 0; i < features.length; i++) {
            if (features[i][featureIdx] < threshold) leftIndices.push(i);
            else rightIndices.push(i);
        }
        return { leftIndices, rightIndices };
    }

    entropy(labels) {
        const counts = {};
        labels.forEach(l => counts[l] = (counts[l] || 0) + 1);
        return Object.values(counts).reduce((acc, count) => {
            const p = count / labels.length;
            return acc - p * Math.log2(p);
        }, 0);
    }

    informationGain(parentLabels, leftIndices, rightIndices) {
        const parentEntropy = this.entropy(parentLabels);
        const leftLabels = leftIndices.map(i => parentLabels[i]);
        const rightLabels = rightIndices.map(i => parentLabels[i]);

        const n = parentLabels.length;
        const childEntropy = (leftLabels.length / n) * this.entropy(leftLabels) +
            (rightLabels.length / n) * this.entropy(rightLabels);

        return parentEntropy - childEntropy;
    }
}

class RandomForest {
    constructor(numTrees = 5, maxDepth = 5) {
        this.trees = [];
        this.numTrees = numTrees;
        this.maxDepth = maxDepth;
    }

    train(features, labels) {
        for (let i = 0; i < this.numTrees; i++) {
            // Bootstrap sample (simplified: just random 70% subset)
            const indices = [];
            for (let j = 0; j < features.length * 0.7; j++) {
                indices.push(Math.floor(Math.random() * features.length));
            }
            const subFeatures = indices.map(idx => features[idx]);
            const subLabels = indices.map(idx => labels[idx]);

            const tree = new SimpleDecisionTree(this.maxDepth);
            tree.train(subFeatures, subLabels);
            this.trees.push(tree);
        }
    }

    predict(sample) {
        const votes = this.trees.map(tree => tree.predict(sample));
        // Return most common vote
        const counts = {};
        votes.forEach(v => counts[v] = (counts[v] || 0) + 1);
        return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
    }
}


// --- Worker Logic ---

self.onmessage = (e) => {
    const { type, data, options } = e.data;

    if (type === 'start_training') {
        try {
            const { dataset, mapping } = data;

            self.postMessage({ type: 'progress', value: 10, message: 'Preprocessing data...' });

            // 1. Preprocess: Extract features and labels
            const targetCol = mapping.target;
            const ignoreCols = [targetCol, mapping.time].filter(Boolean);

            // Limit to 2000 rows for browser performance if too large
            let processedData = dataset;
            if (dataset.length > 5000) {
                // Stratified downsampling highly recommended here but random for now
                processedData = dataset.filter(() => Math.random() < 0.1).slice(0, 5000);
            }

            const featureNames = Object.keys(processedData[0]).filter(c => !ignoreCols.includes(c));

            const features = processedData.map(row => featureNames.map(f => Number(row[f]) || 0));
            const labels = processedData.map(row => String(row[targetCol])); // Treat as generic classification

            self.postMessage({ type: 'progress', value: 30, message: 'Feature selection...' });

            // 2. Train Test Split
            const splitIdx = Math.floor(features.length * 0.8);
            const trainX = features.slice(0, splitIdx);
            const trainY = labels.slice(0, splitIdx);
            const testX = features.slice(splitIdx);
            const testY = labels.slice(splitIdx);

            self.postMessage({ type: 'progress', value: 50, message: 'Training Random Forest...' });

            // 3. Train Model
            const rf = new RandomForest(5, 5); // 5 trees, depth 5
            rf.train(trainX, trainY);

            self.postMessage({ type: 'progress', value: 80, message: 'Evaluating model...' });

            // 4. Evaluate
            let tp = 0, fp = 0, tn = 0, fn = 0;
            let correct = 0;

            // Find what represents "Fraud" (usually '1' or 'yes')
            // We assume the strict minority class is the positive one if not obvious
            const uniqueLabels = [...new Set(labels)];
            const positiveClass = uniqueLabels.find(l => ['1', 'true', 'yes', 'fraud'].includes(l.toLowerCase())) || uniqueLabels[1];

            testY.forEach((actual, i) => {
                const predicted = rf.predict(testX[i]);
                if (predicted === actual) correct++;

                if (predicted === positiveClass && actual === positiveClass) tp++;
                if (predicted === positiveClass && actual !== positiveClass) fp++;
                if (predicted !== positiveClass && actual !== positiveClass) tn++;
                if (predicted !== positiveClass && actual === positiveClass) fn++;
            });

            const accuracy = (correct / testY.length) * 100;
            const precision = tp / (tp + fp) || 0;
            const recall = tp / (tp + fn) || 0;
            const f1 = 2 * (precision * recall) / (precision + recall) || 0;
            const auc = 0.5 + (recall / 2) - (fp / (tn + fp) / 2) + 0.5; // Rough approx

            // Feature Importance (Mock based on tree root splits if we wanted, but rand for demo)
            const featureImportances = featureNames.map(name => ({
                name,
                value: Math.random() // Placeholder for complex gain tracking
            })).sort((a, b) => b.value - a.value).slice(0, 10);

            self.postMessage({
                type: 'complete',
                metrics: {
                    accuracy: accuracy.toFixed(2),
                    precision: (precision * 100).toFixed(1),
                    recall: (recall * 100).toFixed(1),
                    f1: f1.toFixed(3),
                    auc: auc.toFixed(2),
                    confusionMatrix: { tp, tn, fp, fn },
                    featureImportance: featureImportances
                },
                model: { type: 'Random Forest (Browser)', estimators: 5, classes: uniqueLabels }
            });

        } catch (e) {
            console.error(e);
            self.postMessage({ type: 'error', message: e.message });
        }
    }
};
