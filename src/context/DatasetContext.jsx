import React, { createContext, useContext, useState, useReducer } from 'react';

const DatasetContext = createContext();

const initialState = {
    rawDataset: null,
    validatedData: null,
    isTraining: false,
    trainingProgress: 0,
    metrics: null,
    model: null,
    insights: null,
    currentPage: 1, // 1=Upload, 2=Train, 3=Insights
};

function datasetReducer(state, action) {
    switch (action.type) {
        case 'SET_DATASET':
            return { ...state, rawDataset: action.payload, validatedData: action.payload }; // Detailed validation later
        case 'START_TRAINING':
            return { ...state, isTraining: true, trainingProgress: 0 };
        case 'UPDATE_PROGRESS':
            return { ...state, trainingProgress: action.payload };
        case 'TRAINING_COMPLETE':
            return { ...state, isTraining: false, trainingProgress: 100, metrics: action.payload.metrics, model: action.payload.model };
        case 'SET_INSIGHTS':
            return { ...state, insights: action.payload };
        case 'SET_PAGE':
            return { ...state, currentPage: action.payload };
        case 'RESET':
            return initialState;
        default:
            return state;
    }
}

export function DatasetProvider({ children }) {
    const [state, dispatch] = useReducer(datasetReducer, initialState);

    const setDataset = (data) => dispatch({ type: 'SET_DATASET', payload: data });
    const startTraining = () => dispatch({ type: 'START_TRAINING' });
    const updateProgress = (progress) => dispatch({ type: 'UPDATE_PROGRESS', payload: progress });
    const trainingComplete = (metrics, model) => dispatch({ type: 'TRAINING_COMPLETE', payload: { metrics, model } });
    const setInsights = (insights) => dispatch({ type: 'SET_INSIGHTS', payload: insights });
    const setPage = (page) => dispatch({ type: 'SET_PAGE', payload: page });
    const resetApp = () => dispatch({ type: 'RESET' });

    return (
        <DatasetContext.Provider value={{
            state,
            setDataset,
            startTraining,
            updateProgress,
            trainingComplete,
            setInsights,
            setPage,
            resetApp
        }}>
            {children}
        </DatasetContext.Provider>
    );
}

export function useDataset() {
    return useContext(DatasetContext);
}
