import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import API from '../services/api';
import { FileText, ChevronDown, ChevronUp } from 'lucide-react';

const Scorecard = () => {
    const { id } = useParams();
    const [match, setMatch] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeInnings, setActiveInnings] = useState(0);

    useEffect(() => {
        const fetchMatch = async () => {
            try {
                const { data } = await API.get(`/matches/${id}`);
                setMatch(data);
                setActiveInnings(data.currentInningsIndex);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchMatch();
    }, [id]);

    if (loading || !match) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading scorecard...</div>;

    const currentInning = match.innings[activeInnings];

    return (
        <div style={{ padding: '2rem' }}>
            <h1 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={32} color="var(--primary)" /> Full Scorecard
            </h1>

            {/* Innings Selector */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                {match.innings.map((inn, idx) => (
                    <button 
                        key={idx}
                        className="btn-primary"
                        style={{ 
                            background: activeInnings === idx ? 'var(--primary)' : 'var(--glass-bg)',
                            color: activeInnings === idx ? 'black' : 'white',
                            border: activeInnings === idx ? 'none' : '1px solid var(--border)'
                        }}
                        onClick={() => setActiveInnings(idx)}
                    >
                        {inn.battingTeam} Innings
                    </button>
                ))}
            </div>

            {/* Batting Table */}
            <div className="glass-card" style={{ marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', color: 'var(--primary)' }}>Batting - {currentInning.battingTeam}</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Batter</th>
                            <th>Status</th>
                            <th>R</th>
                            <th>B</th>
                            <th>4s</th>
                            <th>6s</th>
                            <th>SR</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentInning.battingPerformance.map((player, i) => (
                            <tr key={i}>
                                <td style={{ fontWeight: '600' }}>{player.name}</td>
                                <td style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                    {player.isOut ? `c ${player.bowler} b ${player.bowler}` : 'Not Out'}
                                </td>
                                <td style={{ fontWeight: 'bold' }}>{player.runs}</td>
                                <td>{player.balls}</td>
                                <td>{player.fours}</td>
                                <td>{player.sixes}</td>
                                <td>{(player.balls > 0 ? (player.runs / player.balls) * 100 : 0).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colSpan="2" style={{ textAlign: 'right', fontWeight: 'bold' }}>Total</td>
                            <td style={{ fontWeight: 'bold', fontSize: '1.25rem', color: 'var(--primary)' }}>{currentInning.totalRuns}/{currentInning.wickets}</td>
                            <td colSpan="4">({currentInning.oversBowled} ov)</td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            {/* Bowling Table */}
            <div className="glass-card">
                <h3 style={{ marginBottom: '1rem', color: 'var(--primary)' }}>Bowling - {currentInning.bowlingTeam}</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Bowler</th>
                            <th>O</th>
                            <th>M</th>
                            <th>R</th>
                            <th>W</th>
                            <th>Econ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentInning.bowlingPerformance.map((player, i) => (
                            <tr key={i}>
                                <td style={{ fontWeight: '600' }}>{player.name}</td>
                                <td>{player.overs}</td>
                                <td>{player.maidens}</td>
                                <td>{player.runsConceded}</td>
                                <td style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{player.wickets}</td>
                                <td>{(player.balls > 0 ? (player.runsConceded / (player.balls / 6)) : 0).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Scorecard;
