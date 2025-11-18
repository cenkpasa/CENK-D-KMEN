
import React, { useState, useContext } from 'react';
import { AppContext } from '../contexts/AppContext';
import { DatabaseService } from '../services/databaseService';

const LoginScreen: React.FC = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useContext(AppContext);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        const user = DatabaseService.findUser(username);
        if (user && user.password === password) {
            login(user);
        } else {
            setError('Geçersiz kullanıcı adı veya şifre.');
        }
    };

    return (
        <div className="flex items-center justify-center h-screen bg-gray-300">
            <div className="w-full max-w-md p-8 space-y-6 bg-gray-200 rounded-md shadow-lg border-2 border-gray-400">
                <h2 className="text-2xl font-bold text-center text-gray-700">Personel Takip Programı Giriş</h2>
                <form className="space-y-6" onSubmit={handleLogin}>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Kullanıcı Adı</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-3 py-2 mt-1 text-gray-900 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Şifre</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-3 py-2 mt-1 text-gray-900 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>
                    {error && <p className="text-sm text-red-600">{error}</p>}
                    <div className="flex items-center justify-between">
                        <button
                            type="button"
                            className="text-sm text-blue-600 hover:underline"
                            onClick={() => alert('Şifre sıfırlama özelliği henüz eklenmemiştir.')}
                        >
                            Şifremi Unuttum?
                        </button>
                         <button
                            type="button"
                            className="text-sm text-blue-600 hover:underline"
                            onClick={() => alert('Kullanıcı oluşturma sadece yönetici tarafından yapılabilir.')}
                        >
                            Kullanıcı Oluştur
                        </button>
                    </div>
                    <div>
                        <button
                            type="submit"
                            className="w-full px-4 py-2 font-medium text-white bg-blue-600 border border-blue-700 rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            Giriş Yap
                        </button>
                    </div>
                     <p className="text-xs text-center text-gray-500">Demo için: Kullanıcı Adı: admin, Şifre: 1234</p>
                </form>
            </div>
        </div>
    );
};

export default LoginScreen;
