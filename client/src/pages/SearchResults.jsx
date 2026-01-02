import React, { useState } from 'react';
import api from '../api';
import { Search, Sparkles } from 'lucide-react';

export default function SearchResults() {
    const [query, setQuery] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!query.trim()) return;

        setLoading(true);
        try {
            const res = await api.post('/meetings/search', { query });
            setResult(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto">
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold mb-4">Ask Meeting Brain</h1>
                <form onSubmit={handleSearch} className="relative max-w-xl mx-auto">
                    <input
                        type="text"
                        className="w-full p-4 pl-12 rounded-full border border-slate-200 shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none text-lg"
                        placeholder="When did we discuss the API budget?"
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                    />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <button
                        type="submit"
                        disabled={loading}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-indigo-600 text-white px-4 py-2 rounded-full hover:bg-indigo-700 transition"
                    >
                        {loading ? 'Thinking...' : 'Ask'}
                    </button>
                </form>
            </div>

            {result && (
                <div className="space-y-6 animate-fade-in">
                    {/* AI Answer */}
                    <div className="bg-gradient-to-br from-indigo-50 to-white p-6 rounded-xl border border-indigo-100 shadow-sm">
                        <h3 className="text-indigo-900 font-bold mb-2 flex items-center gap-2"><Sparkles size={18} /> AI Answer</h3>
                        <p className="text-slate-800 leading-relaxed">{result.answer}</p>
                    </div>

                    {/* Sources */}
                    <div>
                        <h3 className="font-bold text-slate-700 mb-4 px-2">Source Context</h3>
                        <div className="space-y-4">
                            {result.sources.map((source, i) => (
                                <div key={i} className="bg-white p-4 rounded-lg border border-slate-100 shadow-sm">
                                    <div className="flex justify-between text-xs text-slate-400 mb-2 uppercase tracking-wide font-semibold">
                                        <span>{source.title}</span>
                                        <span>{new Date(source.date).toLocaleDateString()}</span>
                                    </div>
                                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">"{source.text}"</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
