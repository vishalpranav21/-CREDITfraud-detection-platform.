import Papa from 'papaparse';
import _ from 'lodash';

// Expected columns check removed as we now use dynamic mapping
// const REQUIRED_COLUMNS = ['Time', 'Amount', 'Class'];

export const processCSV = (file, onProgress) => {
    return new Promise((resolve, reject) => {
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            dynamicTyping: true, // Automatically convert numbers
            // worker: true, // Removed to avoid environmental issues in dev
            // step: (row) => {}, // Removed to ensure we get full data in complete
            complete: (results) => {
                resolve(results);
            },
            error: (error) => {
                reject(error);
            },
        });
    });
};

export const validateDataset = (data, mapping) => {
    const errors = [];
    const warnings = [];

    if (!data || data.length === 0) {
        return { isValid: false, errors: ["Dataset is empty"], warnings: [], stats: null };
    }

    const columns = Object.keys(data[0]);

    // Dynamic validation based on mapping
    if (!mapping || !mapping.target) {
        return { isValid: false, errors: ["Target column not mapped."], warnings: [], stats: null };
    }

    if (!columns.includes(mapping.target)) {
        errors.push(`Mapped target column '${mapping.target}' not found in dataset.`);
    }

    // Check data types and stats
    let fraudCount = 0;
    let nullCount = 0;

    for (let i = 0; i < data.length; i++) {
        const row = data[i];
        const targetVal = row[mapping.target];

        // Check fraud (flexible check for 1, "1", "true", "yes")
        if (targetVal == 1 || targetVal === '1' || targetVal === true || (typeof targetVal === 'string' && targetVal.toLowerCase() === 'yes')) {
            fraudCount++;
        }

        // Check nulls
        if (Object.values(row).some(val => val === null || val === undefined || val === '')) {
            nullCount++;
        }
    }

    const totalRows = data.length;
    const fraudRate = (fraudCount / totalRows) * 100;

    if (fraudRate === 0) {
        warnings.push(`No positive cases found in '${mapping.target}'. Model cannot learn.`);
    } else if (fraudRate < 0.1) {
        warnings.push(`Dataset is highly imbalanced (${fraudRate.toFixed(3)}% positive).`);
    }

    if (nullCount > 0) {
        warnings.push(`${nullCount} rows contain missing values.`);
    }

    return {
        isValid: errors.length === 0,
        errors,
        warnings,
        stats: {
            totalRows,
            totalColumns: columns.length,
            fraudCount,
            legitimateCount: totalRows - fraudCount,
            fraudRate: fraudRate.toFixed(4),
            columns
        }
    };
};
