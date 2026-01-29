import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LandingPage, MapPage } from './pages';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path='/'
                    element={<LandingPage />}
                />
                <Route
                    path='/map'
                    element={<MapPage />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
