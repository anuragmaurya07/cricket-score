import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { PlusCircle, Play, FileText, ChevronRight } from 'lucide-react';

const Dashboard = () => {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMatches = async () => {
            try {
                const { data } = await API.get('/matches');
                setMatches(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchMatches();
    }, []);

    if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading matches...</div>;

    return (
        <div style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2.5rem' }}>Your Matches</h1>
                <Link to="/match-setup" className="btn-primary">
                    <PlusCircle size={20} /> New Match
                </Link>
            </div>

            {matches.length === 0 ? (
                <div className="glass-card" style={{ textAlign: 'center', padding: '4rem' }}>
                    <h3 style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>No matches found. Start by creating one!</h3>
                    <Link to="/match-setup" className="btn-primary">Create Match</Link>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                    {matches.map(match => (
                        <div key={match._id} className="glass-card" style={{ position: 'relative' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <span style={{ 
                                    padding: '0.25rem 0.75rem', 
                                    borderRadius: '1rem', 
                                    fontSize: '0.75rem', 
                                    background: match.status === 'live' ? 'rgba(0, 255, 136, 0.1)' : 'rgba(255, 255, 255, 0.1)',
                                    color: match.status === 'live' ? 'var(--primary)' : 'var(--text-muted)'
                                }}>
                                    {match.status.toUpperCase()}
                                </span>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                    {new Date(match.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                            
                            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '1.125rem' }}>{match.teamA.name}</div>
                                </div>
                                <div style={{ color: 'var(--primary)', fontWeight: 'bold' }}>VS</div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '1.125rem' }}>{match.teamB.name}</div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto' }}>
                                {match.status === 'live' ? (
                                    <Link to={`/live/${match._id}`} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                                        <Play size={18} /> Continue
                                    </Link>
                                ) : (
                                    <Link to={`/summary/${match._id}`} className="btn-primary" style={{ flex: 1, justifyContent: 'center', background: 'var(--glass-bg)', color: 'white' }}>
                                        <FileText size={18} /> Summary
                                    </Link>
                                )}
                                <Link to={`/scorecard/${match._id}`} style={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    color: 'var(--text-muted)', 
                                    textDecoration: 'none',
                                    padding: '0.5rem'
                                }}>
                                    Scorecard <ChevronRight size={18} />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Dashboard;
