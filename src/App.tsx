import React from 'react';
import { useApp } from './context/AppContext';
import { MainLayout } from './components/Layout/MainLayout';
import { FileUploader } from './components/Upload/FileUploader';
import { DashboardPage } from './components/Dashboard/DashboardPage';
import { MappingManager } from './components/Mapping/MappingManager';
import { DataTable } from './components/DataTable/DataTable';
import { GeminiReport } from './components/Report/GeminiReport';
import { Settings } from './components/Settings/Settings';

function AppContent() {
  const { state } = useApp();

  const renderPage = () => {
    switch (state.currentPage) {
      case 'upload':
        return <FileUploader />;
      case 'dashboard':
        return <DashboardPage />;
      case 'analysis':
        return <MappingManager />;
      case 'datatable':
        return <DataTable />;
      case 'report':
        return <GeminiReport />;
      case 'settings':
        return <Settings />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <MainLayout>
      {renderPage()}
    </MainLayout>
  );
}

export default AppContent;
