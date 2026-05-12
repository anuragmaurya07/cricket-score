import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';
import { Trophy, Star, TrendingUp, User as UserIcon } from 'lucide-react';

const MatchSummary = () => {
    const { id } = useParams();
    const [match, setMatch] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMatch = async () => {
            try {
                const { data } = await API.get(`/matches/${id}`);
                setMatch(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchMatch();
    }, [id]);

    if (loading || !match) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading summary...</div>;

    const getTopScorer = (inning) => {
        return inning.battingPerformance.reduce((prev, current) => (prev.runs > current.runs) ? prev : current);
    };

    const getBestBowler = (inning) => {
        return inning.bowlingPerformance.reduce((prev, current) => (prev.wickets > current.wickets) ? prev : current);
    };

    const topScorer = getTopScorer(match.innings[0]);
    const bestBowler = getBestBowler(match.innings[0]);

    return (
        <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
            <div className="glass-card" style={{ textAlign: 'center', marginBottom: '2rem', borderBottom: '5px solid var(--primary)' }}>
                <Trophy size={64} color="var(--primary)" style={{ marginBottom: '1rem' }} />
                <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Match Summary</h1>
                <h2 style={{ color: 'var(--primary)', marginBottom: '1.5rem' }}>{match.resultNote}</h2>
                
                <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '1rem 0' }}>
                    <div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{match.teamA.name}</div>
                        <div style={{ fontSize: '2rem', color: 'var(--primary)' }}>{match.innings[0].totalRuns}/{match.innings[0].wickets}</div>
                        <div style={{ color: 'var(--text-muted)' }}>({match.innings[0].oversBowled} ov)</div>
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-muted)' }}>VS</div>
                    <div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{match.teamB.name}</div>
                        <div style={{ fontSize: '2rem', color: 'var(--primary)' }}>
                            {match.innings[1]?.totalRuns || 0}/{match.innings[1]?.wickets || 0}
                        </div>
                        <div style={{ color: 'var(--text-muted)' }}>({match.innings[1]?.oversBowled || 0} ov)</div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div className="glass-card">
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Star size={20} color="var(--primary)" /> Top Performances
                    </h3>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div style={{ background: 'rgba(0, 255, 136, 0.1)', padding: '1rem', borderRadius: '50%' }}>
                            <UserIcon size={24} color="var(--primary)" />
                        </div>
                        <div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Top Batsman</div>
                            <div style={{ fontWeight: 'bold', fontSize: '1.125rem' }}>{topScorer.name}</div>
                            <div style={{ color: 'var(--primary)' }}>{topScorer.runs} ({topScorer.balls})</div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '1rem', borderRadius: '50%' }}>
                            <TrendingUp size={24} color="var(--secondary)" />
                        </div>
                        <div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Best Bowler</div>
                            <div style={{ fontWeight: 'bold', fontSize: '1.125rem' }}>{bestBowler.name}</div>
                            <div style={{ color: 'var(--secondary)' }}>{bestBowler.wickets}/{bestBowler.runsConceded}</div>
                        </div>
                    </div>
                </div>

                <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                    <h3 style={{ marginBottom: '1.5rem' }}>Quick Actions</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
                        <Link to={`/scorecard/${id}`} className="btn-primary" style={{ justifyContent: 'center' }}>View Full Scorecard</Link>
                        <Link to="/" className="btn-primary" style={{ background: 'var(--glass-bg)', color: 'white', justifyContent: 'center' }}>Back to Dashboard</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MatchSummary;
