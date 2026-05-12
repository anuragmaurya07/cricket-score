const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    team: { type: String, required: true },
    battingStats: {
        runs: { type: Number, default: 0 },
        balls: { type: Number, default: 0 },
        fours: { type: Number, default: 0 },
        sixes: { type: Number, default: 0 },
        howOut: { type: String, default: 'Not Out' }
    },
    bowlingStats: {
        overs: { type: Number, default: 0 },
        runsConceded: { type: Number, default: 0 },
        wickets: { type: Number, default: 0 },
        maidens: { type: Number, default: 0 }
    }
});

module.exports = mongoose.model('Player', playerSchema);
