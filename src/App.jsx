import React from 'react';
import { DatasetProvider, useDataset } from './context/DatasetContext';
import Layout from './components/Layout';
import UploadPage from './pages/UploadPage';
import TrainingPage from './pages/TrainingPage';
import InsightsPage from './pages/InsightsPage';

function AppContent() {
    const { state } = useDataset();

    return (
        <Layout>
            {state.currentPage === 1 && <UploadPage />}
            {state.currentPage === 2 && <TrainingPage />}
            {state.currentPage === 3 && <InsightsPage />}
        </Layout>
    );
}

function App() {
    return (
        <DatasetProvider>
            <AppContent />
        </DatasetProvider>
    );
}

export default App;
