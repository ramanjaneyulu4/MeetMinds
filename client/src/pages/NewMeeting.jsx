import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Loader2 } from 'lucide-react';

export default function NewMeeting() {
    const [formData, setFormData] = useState({
        title: '',
        attendees: '',
        transcript: '',
        date: new Date().toISOString().split('T')[0]
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload = {
                ...formData,
                attendees: formData.attendees.split(',').map(a => a.trim())
            };
            await api.post('/meetings', payload);
            navigate('/');
        } catch (err) {
            console.error(err);
            alert('Failed to process meeting. See console for details.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-slate-100">
            <h1 className="text-2xl font-bold mb-6">Process New Meeting</h1>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Meeting Title</label>
                    <input
                        type="text"
                        required
                        className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={formData.title}
                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                        placeholder="e.g. Weekly Standup"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                        <input
                            type="date"
                            required
                            className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={formData.date}
                            onChange={e => setFormData({ ...formData, date: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Attendees (comma separated)</label>
                        <input
                            type="text"
                            className="w-full p-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={formData.attendees}
                            onChange={e => setFormData({ ...formData, attendees: e.target.value })}
                            placeholder="Alice, Bob, Charlie"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Transcript</label>
                    <p className="text-xs text-slate-500 mb-2">Paste the raw transcript here (e.g., "Rahul: Hi everyone..."). The AI will clean and process it.</p>
                    <textarea
                        required
                        className="w-full p-3 border border-slate-200 rounded-lg h-64 focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm"
                        value={formData.transcript}
                        onChange={e => setFormData({ ...formData, transcript: e.target.value })}
                        placeholder="[00:00] Speaker 1: Hello..."
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition flex justify-center items-center gap-2"
                >
                    {loading ? (
                        <><Loader2 className="animate-spin" /> Processing with Gemini...</>
                    ) : (
                        'Generate MoM & Action Items'
                    )}
                </button>
            </form>
        </div>
    );
}
