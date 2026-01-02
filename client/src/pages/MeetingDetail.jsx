import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import { CheckSquare, FileText, List, Mail, Loader2, MessageSquare } from 'lucide-react';

export default function MeetingDetail() {
    const { id } = useParams();
    const [meeting, setMeeting] = useState(null);
    const [loading, setLoading] = useState(true);
    const [emailLoading, setEmailLoading] = useState(false);
    const [generatedEmail, setGeneratedEmail] = useState('');
    const [activeTab, setActiveTab] = useState('mom');

    useEffect(() => {
        api.get(`/meetings/${id}`).then(res => {
            setMeeting(res.data);
            setLoading(false);
        }).catch(console.error);
    }, [id]);

    const handleGenerateEmail = async () => {
        setEmailLoading(true);
        try {
            const res = await api.post('/email', { meetingId: id });
            setGeneratedEmail(res.data.emailBody);
            setActiveTab('email');
        } catch (err) {
            alert('Failed to generate email');
        } finally {
            setEmailLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading details...</div>;
    if (!meeting) return <div className="p-8 text-center">Meeting not found</div>;

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Sidebar / Info */}
            <div className="lg:col-span-1 space-y-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <h1 className="text-2xl font-bold text-slate-800 mb-2">{meeting.title}</h1>
                    <div className="text-slate-500 text-sm mb-4">
                        <p>{new Date(meeting.date).toLocaleDateString()}</p>
                        <p>{meeting.attendees.join(', ')}</p>
                    </div>

                    <button
                        onClick={handleGenerateEmail}
                        disabled={emailLoading}
                        className="w-full py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition flex justify-center items-center gap-2 mb-4"
                    >
                        {emailLoading ? <Loader2 className="animate-spin" size={18} /> : <Mail size={18} />}
                        Generate Follow-up Email
                    </button>
                </div>

                {/* Action Items */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><CheckSquare className="text-indigo-600" /> Action Items</h3>
                    <ul className="space-y-3">
                        {meeting.actionItems.map((item, i) => (
                            <li key={i} className="flex items-start gap-3 p-2 hover:bg-slate-50 rounded">
                                <input type="checkbox" className="mt-1.5" />
                                <div>
                                    <p className="font-medium text-slate-800">{item.task}</p>
                                    <p className="text-xs text-slate-500">Owner: {item.owner} | Due: {item.deadline}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Main Content Tabs */}
            <div className="lg:col-span-2">
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden min-h-[600px]">
                    <div className="flex border-b border-slate-100">
                        <button
                            onClick={() => setActiveTab('mom')}
                            className={`flex-1 py-4 font-medium flex justify-center items-center gap-2 ${activeTab === 'mom' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500'}`}
                        >
                            <List size={18} /> Minutes
                        </button>
                        <button
                            onClick={() => setActiveTab('transcript')}
                            className={`flex-1 py-4 font-medium flex justify-center items-center gap-2 ${activeTab === 'transcript' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500'}`}
                        >
                            <FileText size={18} /> Transcript
                        </button>
                        {generatedEmail && (
                            <button
                                onClick={() => setActiveTab('email')}
                                className={`flex-1 py-4 font-medium flex justify-center items-center gap-2 ${activeTab === 'email' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500'}`}
                            >
                                <Mail size={18} /> Email Draft
                            </button>
                        )}
                    </div>

                    <div className="p-6">
                        {activeTab === 'mom' && (
                            <div className="space-y-6">
                                <section>
                                    <h3 className="font-bold text-slate-800 mb-2">Key Points</h3>
                                    <ul className="list-disc pl-5 space-y-1 text-slate-700">
                                        {meeting.mom.keyPoints.map((pt, i) => <li key={i}>{pt}</li>)}
                                    </ul>
                                </section>
                                <section>
                                    <h3 className="font-bold text-slate-800 mb-2">Decisions Made</h3>
                                    <ul className="list-disc pl-5 space-y-1 text-slate-700">
                                        {meeting.mom.decisions.map((pt, i) => <li key={i}>{pt}</li>)}
                                    </ul>
                                </section>
                                <section>
                                    <h3 className="font-bold text-slate-800 mb-2">Open Questions</h3>
                                    <ul className="list-disc pl-5 space-y-1 text-slate-700">
                                        {meeting.mom.openQuestions.map((pt, i) => <li key={i}>{pt}</li>)}
                                    </ul>
                                </section>
                            </div>
                        )}

                        {activeTab === 'transcript' && (
                            <div className="whitespace-pre-wrap text-slate-600 font-mono text-sm leading-relaxed">
                                {meeting.transcript}
                            </div>
                        )}

                        {activeTab === 'email' && (
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                <pre className="whitespace-pre-wrap font-sans text-slate-700">{generatedEmail}</pre>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
