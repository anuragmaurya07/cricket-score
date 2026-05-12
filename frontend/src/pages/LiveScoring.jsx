import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { Shield, Target, Users, AlertCircle } from 'lucide-react';

const LiveScoring = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [match, setMatch] = useState(null);
    const [loading, setLoading] = useState(true);
    const [striker, setStriker] = useState('');
    const [nonStriker, setNonStriker] = useState('');
    const [currentBowler, setCurrentBowler] = useState('');

    useEffect(() => {
        const fetchMatch = async () => {
            try {
                const { data } = await API.get(`/matches/${id}`);
                setMatch(data);
                setStriker(data.striker || data.innings[data.currentInningsIndex].battingPerformance[0]?.name);
                setNonStriker(data.nonStriker || data.innings[data.currentInningsIndex].battingPerformance[1]?.name);
                setCurrentBowler(data.currentBowler || data.innings[data.currentInningsIndex].bowlingPerformance[0]?.name);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchMatch();
    }, [id]);

    const handleScore = async (runs, extraType = '', wicket = false) => {
        try {
            const { data } = await API.put(`/matches/${id}/score`, {
                runs,
                extraType,
                wicket,
                batsman: striker,
                bowler: currentBowler,
                striker: runs % 2 !== 0 ? nonStriker : striker,
                nonStriker: runs % 2 !== 0 ? striker : nonStriker
            });

            setMatch(data);
            
            // Logic for strike rotation on odd runs
            if (runs % 2 !== 0) {
                const temp = striker;
                setStriker(nonStriker);
                setNonStriker(temp);
            }

            if (data.status === 'completed') {
                navigate(`/summary/${id}`);
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (loading || !match) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading live score...</div>;

    const currentInning = match.innings[match.currentInningsIndex];
    const isSecondInnings = match.currentInningsIndex === 1;

    return (
        <div style={{ padding: '2rem' }}>
            {/* Score Header */}
            <div className="glass-card" style={{ marginBottom: '2rem', textAlign: 'center', borderTop: '4px solid var(--primary)' }}>
                <div style={{ color: 'var(--primary)', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                    {currentInning.battingTeam} vs {currentInning.bowlingTeam}
                </div>
                <div style={{ fontSize: '4rem', fontWeight: 'bold' }}>
                    {currentInning.totalRuns} / {currentInning.wickets}
                </div>
                <div style={{ fontSize: '1.25rem', color: 'var(--text-muted)' }}>
                    Overs: {currentInning.oversBowled} ({match.overs})
                </div>
                {isSecondInnings && (
                    <div style={{ marginTop: '1rem', color: 'var(--primary)', fontSize: '1.1rem' }}>
                        Need {match.innings[0].totalRuns + 1 - currentInning.totalRuns} from {match.overs * 6 - currentInning.totalBalls} balls
                    </div>
                )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
                {/* Scoring Controls */}
                <div>
                    <div className="glass-card">
                        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Shield size={20} /> Score Updates
                        </h3>
                        
                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Striker</label>
                                <select className="input-field" value={striker} onChange={(e) => setStriker(e.target.value)}>
                                    {currentInning.battingPerformance.filter(p => !p.isOut).map(p => (
                                        <option key={p.name} value={p.name}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Non-Striker</label>
                                <select className="input-field" value={nonStriker} onChange={(e) => setNonStriker(e.target.value)}>
                                    {currentInning.battingPerformance.filter(p => !p.isOut && p.name !== striker).map(p => (
                                        <option key={p.name} value={p.name}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Bowler</label>
                                <select className="input-field" value={currentBowler} onChange={(e) => setCurrentBowler(e.target.value)}>
                                    {currentInning.bowlingPerformance.map(p => (
                                        <option key={p.name} value={p.name}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="score-btns">
                            {[0, 1, 2, 3, 4, 6].map(runs => (
                                <button key={runs} className="score-btn" onClick={() => handleScore(runs)}>
                                    {runs}
                                </button>
                            ))}
                            <button className="score-btn" onClick={() => handleScore(0, 'Wide')}>WD</button>
                            <button className="score-btn" onClick={() => handleScore(0, 'No Ball')}>NB</button>
                            <button className="score-btn wicket" onClick={() => handleScore(0, '', true)}>WICKET</button>
                        </div>
                    </div>

                    {/* Recent Balls */}
                    <div className="glass-card" style={{ marginTop: '1.5rem' }}>
                        <h4 style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>This Over</h4>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {currentInning.ballByBall.slice(-6).map((ball, i) => (
                                <div key={i} style={{ 
                                    width: '35px', 
                                    height: '35px', 
                                    borderRadius: '50%', 
                                    border: '1px solid var(--border)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 'bold',
                                    background: ball.wicket ? '#ef4444' : (ball.runs >= 4 ? 'var(--primary)' : 'transparent'),
                                    color: (ball.wicket || ball.runs >= 4) ? 'black' : 'white'
                                }}>
                                    {ball.wicket ? 'W' : (ball.extraType ? ball.extraType[0] : ball.runs)}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Live Stats */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="glass-card">
                        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Target size={20} /> Batting
                        </h3>
                        <table style={{ fontSize: '0.875rem' }}>
                            <thead>
                                <tr>
                                    <th>Batsman</th>
                                    <th>R</th>
                                    <th>B</th>
                                    <th>SR</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[striker, nonStriker].map(name => {
                                    const stat = currentInning.battingPerformance.find(p => p.name === name);
                                    if (!stat) return null;
                                    return (
                                        <tr key={name}>
                                            <td style={{ color: name === striker ? 'var(--primary)' : 'white' }}>
                                                {name} {name === striker && '*'}
                                            </td>
                                            <td>{stat.runs}</td>
                                            <td>{stat.balls}</td>
                                            <td>{(stat.balls > 0 ? (stat.runs / stat.balls) * 100 : 0).toFixed(1)}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="glass-card">
                        <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Users size={20} /> Bowling
                        </h3>
                        <table style={{ fontSize: '0.875rem' }}>
                            <thead>
                                <tr>
                                    <th>Bowler</th>
                                    <th>O</th>
                                    <th>R</th>
                                    <th>W</th>
                                    <th>Econ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentInning.bowlingPerformance.filter(p => p.name === currentBowler).map(stat => (
                                    <tr key={stat.name}>
                                        <td>{stat.name}</td>
                                        <td>{stat.overs}</td>
                                        <td>{stat.runsConceded}</td>
                                        <td>{stat.wickets}</td>
                                        <td>{(stat.balls > 0 ? (stat.runsConceded / (stat.balls / 6)) : 0).toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LiveScoring;
