import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { Calendar, Users, ChevronRight } from 'lucide-react';

export default function Dashboard() {
    const [meetings, setMeetings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMeetings();
    }, []);

    const fetchMeetings = async () => {
        try {
            const res = await api.get('/meetings');
            setMeetings(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading meetings...</div>;

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-6 text-slate-800">Your Meetings</h1>

            {meetings.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-slate-100">
                    <p className="text-slate-500 mb-4">No meetings recorded yet.</p>
                    <Link to="/new" className="text-indigo-600 font-semibold hover:underline">Record a new meeting</Link>
                </div>
            ) : (
                <div className="grid gap-4">
                    {meetings.map((meeting) => (
                        <Link to={`/meeting/${meeting._id}`} key={meeting._id} className="block group">
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition flex justify-between items-center group-hover:border-indigo-100">
                                <div>
                                    <h2 className="text-xl font-semibold text-slate-800 mb-2 group-hover:text-indigo-600 transition">{meeting.title}</h2>
                                    <div className="flex items-center gap-4 text-sm text-slate-500">
                                        <span className="flex items-center gap-1"><Calendar size={16} /> {new Date(meeting.date).toLocaleDateString()}</span>
                                        <span className="flex items-center gap-1"><Users size={16} /> {meeting.attendees.length} Attendees</span>
                                    </div>
                                </div>
                                <ChevronRight className="text-slate-300 group-hover:text-indigo-400" />
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
