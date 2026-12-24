import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './index.css';

import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Permalink from './pages/Permalink.jsx';
import OptOut from './pages/OptOut.jsx';
import Battle from './pages/Battle.jsx';
import EmbedDocs from './pages/EmbedDocs.jsx';
import ActionDocs from './pages/ActionDocs.jsx';
import NotFound from './pages/NotFound.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
	<React.StrictMode>
		<BrowserRouter>
			<Routes>
				<Route element={<Layout />}>
					<Route path="/" element={<Home />} />
					<Route path="/r/:username" element={<Permalink />} />
					<Route path="/opt-out" element={<OptOut />} />
					<Route path="/battle" element={<Battle />} />
					<Route path="/embed" element={<EmbedDocs />} />
					<Route path="/action" element={<ActionDocs />} />
					<Route path="*" element={<NotFound />} />
				</Route>
			</Routes>
		</BrowserRouter>
	</React.StrictMode>
);
