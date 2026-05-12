import { useState, useEffect } from 'react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Award, Calendar } from 'lucide-react';

const Profile = () => {
    const { user } = useAuth();
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const { data } = await API.get('/auth/profile');
                setProfileData(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    if (loading || !profileData) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading profile...</div>;

    return (
        <div style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
            <div className="glass-card" style={{ textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                <div style={{ 
                    position: 'absolute', 
                    top: 0, 
                    left: 0, 
                    right: 0, 
                    height: '100px', 
                    background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                    opacity: 0.2
                }}></div>
                
                <div style={{ 
                    width: '120px', 
                    height: '120px', 
                    borderRadius: '50%', 
                    background: 'var(--bg-dark)', 
                    margin: '40px auto 1rem', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    border: '4px solid var(--primary)',
                    position: 'relative'
                }}>
                    <User size={60} color="var(--primary)" />
                </div>

                <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{profileData.name}</h2>
                <div style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
                    <Mail size={16} /> {profileData.email}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', textAlign: 'left' }}>
                    <div className="glass-card" style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                            <Award size={18} /> Matches
                        </div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{profileData.totalMatches || 0}</div>
                    </div>
                    <div className="glass-card" style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                            <Calendar size={18} /> Joined
                        </div>
                        <div style={{ fontSize: '1.125rem', fontWeight: 'bold' }}>{new Date(profileData.createdAt).toLocaleDateString()}</div>
                    </div>
                </div>

                <button className="btn-primary" style={{ marginTop: '2rem', width: '100%', justifyContent: 'center', background: 'var(--glass-bg)', color: 'white' }}>
                    Edit Profile
                </button>
            </div>
        </div>
    );
};

export default Profile;
