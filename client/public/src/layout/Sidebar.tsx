// /client/src/components/layout/Sidebar.tsx

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { admin } from '../../services/api'; // CORRECTED PATH for files 2 levels deep

interface ModelListItem {
    name: string;
    tableName: string;
}

const Sidebar: React.FC = () => {
    const [models, setModels] = useState<ModelListItem[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchModels = async () => {
            try {
                // Fetch the list of published models from the backend
                const response = await admin.getModels();
                setModels(response.data.map((m: any) => ({
                    name: m.name,
                    tableName: m.tableName || m.name.toLowerCase() + 's'
                })));
            } catch (error) {
                console.error('Failed to load models:', error);
            }
        };
        fetchModels();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('user_role');
        navigate('/login');
    };

    return (
        <aside className="w-64 bg-gray-800 text-white p-4 flex flex-col">
            <h1 className="text-xl font-bold mb-6">Dev Platform 🛠️</h1>
            
            <nav className="flex-1 space-y-2">
                <Link to="/admin" className="block p-2 rounded hover:bg-gray-700">Dashboard</Link>
                <Link to="/admin/define" className="block p-2 rounded bg-green-700 hover:bg-green-600">➕ Define New Model</Link>
                
                <h2 className="text-sm font-semibold mt-4 pt-4 border-t border-gray-700">DATA MANAGEMENT</h2>
                
                {models.map((model) => (
                    <Link 
                        key={model.name} 
                        to={`/admin/data/${model.name}`} 
                        className="block p-2 text-sm rounded hover:bg-gray-700"
                    >
                        - {model.name} ({model.tableName})
                    </Link>
                ))}
            </nav>

            <button 
                onClick={handleLogout}
                className="mt-auto p-2 bg-red-600 rounded hover:bg-red-700"
            >
                Logout
            </button>
        </aside>
    );
};

export default Sidebar;
