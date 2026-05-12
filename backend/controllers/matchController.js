const Match = require('../models/Match');
const Player = require('../models/Player');

exports.createMatch = async (req, res) => {
    try {
        const { teamAName, teamBName, teamAPlayers, teamBPlayers, overs, tossWinner, tossDecision } = req.body;

        // Create players for Team A
        const playerAIds = await Promise.all(teamAPlayers.map(name => Player.create({ name, team: teamAName })));
        // Create players for Team B
        const playerBIds = await Promise.all(teamBPlayers.map(name => Player.create({ name, team: teamBName })));

        const battingTeam = tossDecision === 'Batting' ? tossWinner : (tossWinner === teamAName ? teamBName : teamAName);
        const bowlingTeam = battingTeam === teamAName ? teamBName : teamAName;

        const match = await Match.create({
            createdBy: req.user.id,
            teamA: { name: teamAName, players: playerAIds.map(p => p._id) },
            teamB: { name: teamBName, players: playerBIds.map(p => p._id) },
            overs,
            tossWinner,
            tossDecision,
            status: 'live',
            innings: [{
                battingTeam,
                bowlingTeam,
                battingPerformance: (battingTeam === teamAName ? playerAIds : playerBIds).map(p => ({
                    player: p._id,
                    name: p.name
                })),
                bowlingPerformance: (bowlingTeam === teamAName ? playerAIds : playerBIds).map(p => ({
                    player: p._id,
                    name: p.name
                }))
            }]
        });

        res.status(201).json(match);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getMatches = async (req, res) => {
    try {
        const matches = await Match.find({ createdBy: req.user.id }).sort({ createdAt: -1 });
        res.json(matches);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getMatchById = async (req, res) => {
    try {
        const match = await Match.findById(req.params.id).populate('teamA.players teamB.players');
        if (!match) return res.status(404).json({ message: 'Match not found' });
        res.json(match);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateScore = async (req, res) => {
    try {
        const { runs, extraType, wicket, batsman, bowler, striker, nonStriker, isOverComplete } = req.body;
        const match = await Match.findById(req.params.id);
        if (!match) return res.status(404).json({ message: 'Match not found' });

        const currentInning = match.innings[match.currentInningsIndex];
        
        // Update runs
        currentInning.totalRuns += runs;
        if (extraType === 'Wide' || extraType === 'No Ball') {
            currentInning.totalRuns += 1;
            if (extraType === 'Wide') currentInning.extras.wides += 1;
            else currentInning.extras.noBalls += 1;
        } else {
            currentInning.totalBalls += 1;
            currentInning.oversBowled = Math.floor(currentInning.totalBalls / 6) + (currentInning.totalBalls % 6) / 10;
        }

        // Update batsman stats
        const batsmanStat = currentInning.battingPerformance.find(p => p.name === batsman);
        if (batsmanStat) {
            batsmanStat.runs += runs;
            if (extraType !== 'Wide') batsmanStat.balls += 1;
            if (runs === 4) batsmanStat.fours += 1;
            if (runs === 6) batsmanStat.sixes += 1;
        }

        // Update bowler stats
        const bowlerStat = currentInning.bowlingPerformance.find(p => p.name === bowler);
        if (bowlerStat) {
            bowlerStat.runsConceded += runs + (extraType === 'Wide' || extraType === 'No Ball' ? 1 : 0);
            if (extraType !== 'Wide' && extraType !== 'No Ball') bowlerStat.balls += 1;
            bowlerStat.overs = Math.floor(bowlerStat.balls / 6) + (bowlerStat.balls % 6) / 10;
        }

        // Handle wicket
        if (wicket) {
            currentInning.wickets += 1;
            if (batsmanStat) {
                batsmanStat.isOut = true;
                batsmanStat.howOut = 'Bowled'; // Simplified
                batsmanStat.bowler = bowler;
            }
            if (bowlerStat) bowlerStat.wickets += 1;
        }

        // Add to ball-by-ball
        currentInning.ballByBall.push({
            over: Math.floor(currentInning.totalBalls / 6),
            ball: currentInning.totalBalls % 6 || 6,
            runs,
            extraType,
            wicket,
            batsman,
            bowler
        });

        // Update match state (striker/non-striker/bowler)
        match.striker = striker;
        match.nonStriker = nonStriker;
        match.currentBowler = bowler;

        // Check for innings completion or match completion
        const isMatchComplete = match.currentInningsIndex === 1 && 
            (currentInning.totalRuns > match.innings[0].totalRuns || 
             currentInning.wickets === 10 || 
             currentInning.totalBalls === match.overs * 6);

        const isInningsComplete = !isMatchComplete && 
            (currentInning.wickets === 10 || currentInning.totalBalls === match.overs * 6);

        if (isMatchComplete) {
            match.status = 'completed';
            const firstInningsRuns = match.innings[0].totalRuns;
            const secondInningsRuns = currentInning.totalRuns;
            if (secondInningsRuns > firstInningsRuns) {
                match.winner = currentInning.battingTeam;
                match.resultNote = `${currentInning.battingTeam} won by ${10 - currentInning.wickets} wickets`;
            } else if (firstInningsRuns > secondInningsRuns) {
                match.winner = match.innings[0].battingTeam;
                match.resultNote = `${match.innings[0].battingTeam} won by ${firstInningsRuns - secondInningsRuns} runs`;
            } else {
                match.winner = 'Tie';
                match.resultNote = 'Match Tied';
            }
        } else if (isInningsComplete) {
            match.currentInningsIndex = 1;
            const battingTeam = match.innings[0].bowlingTeam;
            const bowlingTeam = match.innings[0].battingTeam;
            
            // Setup second innings
            match.innings.push({
                battingTeam,
                bowlingTeam,
                battingPerformance: match.innings[0].bowlingPerformance.map(p => ({
                    player: p.player,
                    name: p.name
                })),
                bowlingPerformance: match.innings[0].battingPerformance.map(p => ({
                    player: p.player,
                    name: p.name
                }))
            });
        }

        await match.save();
        res.json(match);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
