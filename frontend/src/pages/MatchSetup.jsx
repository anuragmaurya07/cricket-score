import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { Users, Settings, Trophy, CheckCircle } from 'lucide-react';

const MatchSetup = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [teamA, setTeamA] = useState({ name: '', players: Array(11).fill('') });
    const [teamB, setTeamB] = useState({ name: '', players: Array(11).fill('') });
    const [matchDetails, setMatchDetails] = useState({ overs: 20, tossWinner: '', tossDecision: 'Batting' });

    const handleTeamAChange = (index, value) => {
        const newPlayers = [...teamA.players];
        newPlayers[index] = value;
        setTeamA({ ...teamA, players: newPlayers });
    };

    const handleTeamBChange = (index, value) => {
        const newPlayers = [...teamB.players];
        newPlayers[index] = value;
        setTeamB({ ...teamB, players: newPlayers });
    };

    const handleSubmit = async () => {
        try {
            const { data } = await API.post('/matches', {
                teamAName: teamA.name,
                teamBName: teamB.name,
                teamAPlayers: teamA.players.filter(p => p !== ''),
                teamBPlayers: teamB.players.filter(p => p !== ''),
                overs: matchDetails.overs,
                tossWinner: matchDetails.tossWinner || teamA.name,
                tossDecision: matchDetails.tossDecision
            });
            navigate(`/live/${data._id}`);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '2.5rem' }}>Match Setup</h1>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '3rem' }}>
                {[1, 2, 3].map(s => (
                    <div key={s} style={{ 
                        width: '40px', 
                        height: '40px', 
                        borderRadius: '50%', 
                        background: step >= s ? 'var(--primary)' : 'var(--glass-bg)',
                        color: step >= s ? 'black' : 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        transition: 'all 0.3s'
                    }}>
                        {step > s ? <CheckCircle size={20} /> : s}
                    </div>
                ))}
            </div>

            {step === 1 && (
                <div className="glass-card">
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Users size={20} /> Team Details
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                        <div>
                            <label style={{ color: 'var(--text-muted)' }}>Team A Name</label>
                            <input 
                                className="input-field" 
                                value={teamA.name} 
                                onChange={(e) => setTeamA({ ...teamA, name: e.target.value })}
                                placeholder="Enter Team A Name"
                            />
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Players (Min 2)</label>
                                {teamA.players.slice(0, 5).map((p, i) => (
                                    <input 
                                        key={i}
                                        className="input-field" 
                                        style={{ marginTop: '0.5rem' }}
                                        value={p}
                                        onChange={(e) => handleTeamAChange(i, e.target.value)}
                                        placeholder={`Player ${i + 1}`}
                                    />
                                ))}
                            </div>
                        </div>
                        <div>
                            <label style={{ color: 'var(--text-muted)' }}>Team B Name</label>
                            <input 
                                className="input-field" 
                                value={teamB.name} 
                                onChange={(e) => setTeamB({ ...teamB, name: e.target.value })}
                                placeholder="Enter Team B Name"
                            />
                            <div style={{ marginTop: '1rem' }}>
                                <label style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Players (Min 2)</label>
                                {teamB.players.slice(0, 5).map((p, i) => (
                                    <input 
                                        key={i}
                                        className="input-field" 
                                        style={{ marginTop: '0.5rem' }}
                                        value={p}
                                        onChange={(e) => handleTeamBChange(i, e.target.value)}
                                        placeholder={`Player ${i + 1}`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                    <button className="btn-primary" style={{ marginTop: '2rem', width: '100%', justifyContent: 'center' }} onClick={() => setStep(2)}>
                        Next: Match Settings
                    </button>
                </div>
            )}

            {step === 2 && (
                <div className="glass-card">
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Settings size={20} /> Match Settings
                    </h3>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ color: 'var(--text-muted)' }}>Number of Overs</label>
                        <input 
                            type="number" 
                            className="input-field" 
                            value={matchDetails.overs} 
                            onChange={(e) => setMatchDetails({ ...matchDetails, overs: e.target.value })}
                        />
                    </div>
                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ color: 'var(--text-muted)' }}>Toss Winner</label>
                        <select 
                            className="input-field" 
                            style={{ background: 'var(--bg-dark)' }}
                            value={matchDetails.tossWinner}
                            onChange={(e) => setMatchDetails({ ...matchDetails, tossWinner: e.target.value })}
                        >
                            <option value="">Select Team</option>
                            <option value={teamA.name}>{teamA.name}</option>
                            <option value={teamB.name}>{teamB.name}</option>
                        </select>
                    </div>
                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ color: 'var(--text-muted)' }}>Decision</label>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                            {['Batting', 'Bowling'].map(decision => (
                                <button 
                                    key={decision}
                                    className="score-btn"
                                    style={{ flex: 1, background: matchDetails.tossDecision === decision ? 'var(--primary)' : 'var(--glass-bg)', color: matchDetails.tossDecision === decision ? 'black' : 'white' }}
                                    onClick={() => setMatchDetails({ ...matchDetails, tossDecision: decision })}
                                >
                                    {decision}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button className="btn-primary" style={{ flex: 1, background: 'var(--glass-bg)', color: 'white', justifyContent: 'center' }} onClick={() => setStep(1)}>Back</button>
                        <button className="btn-primary" style={{ flex: 2, justifyContent: 'center' }} onClick={handleSubmit}>
                            <Trophy size={20} /> Start Match
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MatchSetup;
