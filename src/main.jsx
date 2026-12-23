import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import {
  fetchLiveTrelloBoardData,
  getInitialTabFromUrl,
  getTrelloIframeClient,
  initializeTrelloConnector,
} from './trello/trelloService.js';

// If loaded by Trello as the hidden iframe connector URL, initialize Power-Up capabilities.
const runningAsConnector = initializeTrelloConnector();

if (!runningAsConnector) {
  const trelloClient = getTrelloIframeClient();
  const initialTab = getInitialTabFromUrl();

  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App
        trelloClient={trelloClient}
        initialViewOverride={initialTab}
        onSyncBoard={trelloClient ? () => fetchLiveTrelloBoardData(trelloClient) : undefined}
      />
    </React.StrictMode>
  );
}
