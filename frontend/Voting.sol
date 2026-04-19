// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

// ============================================================
// Voting.sol — University Election Smart Contract
// Deploy on Ethereum Sepolia Testnet
// ============================================================

contract Voting {
    // ── State Variables ──────────────────────────────────────
    address public admin;
    bool public electionActive;
    uint256 public totalVotes;

    struct Candidate {
        uint256 id;
        string name;
        string department;
        string position;
        uint256 voteCount;
    }

    // Storage
    mapping(uint256 => Candidate) private candidates;
    mapping(address => bool) private voters;      // hasVoted
    uint256 private candidateCount;

    // ── Events ───────────────────────────────────────────────
    event VoteCast(address indexed voter, uint256 candidateId);
    event CandidateAdded(uint256 candidateId, string name);
    event ElectionStarted();
    event ElectionEnded();

    // ── Modifiers ────────────────────────────────────────────
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this");
        _;
    }

    modifier whenActive() {
        require(electionActive, "Election is not active");
        _;
    }

    modifier hasNotVoted() {
        require(!voters[msg.sender], "You have already voted");
        _;
    }

    // ── Constructor ──────────────────────────────────────────
    constructor() {
        admin = msg.sender;
        electionActive = false;
        candidateCount = 0;
        totalVotes = 0;
    }

    // ── Admin Functions ──────────────────────────────────────

    function addCandidate(
        string memory _name,
        string memory _department,
        string memory _position
    ) public onlyAdmin {
        require(!electionActive, "Cannot add candidates during active election");
        require(bytes(_name).length > 0, "Name cannot be empty");

        candidateCount++;
        candidates[candidateCount] = Candidate({
            id: candidateCount,
            name: _name,
            department: _department,
            position: _position,
            voteCount: 0
        });

        emit CandidateAdded(candidateCount, _name);
    }

    function startElection() public onlyAdmin {
        require(!electionActive, "Election already active");
        require(candidateCount > 0, "Add candidates first");
        electionActive = true;
        emit ElectionStarted();
    }

    function endElection() public onlyAdmin {
        require(electionActive, "Election not active");
        electionActive = false;
        emit ElectionEnded();
    }

    // ── Voter Functions ──────────────────────────────────────

    function castVote(uint256 _candidateId)
        public
        whenActive
        hasNotVoted
    {
        require(_candidateId > 0 && _candidateId <= candidateCount, "Invalid candidate");

        voters[msg.sender] = true;
        candidates[_candidateId].voteCount++;
        totalVotes++;

        emit VoteCast(msg.sender, _candidateId);
    }

    // ── View Functions ───────────────────────────────────────

    function getCandidates() public view returns (Candidate[] memory) {
        Candidate[] memory list = new Candidate[](candidateCount);
        for (uint256 i = 1; i <= candidateCount; i++) {
            list[i - 1] = candidates[i];
        }
        return list;
    }

    function hasVoted(address _voter) public view returns (bool) {
        return voters[_voter];
    }

    function getWinner()
        public
        view
        returns (string memory winnerName, uint256 winnerVotes)
    {
        require(!electionActive, "Election still active");
        require(totalVotes > 0, "No votes cast");

        uint256 maxVotes = 0;
        uint256 winnerId = 0;

        for (uint256 i = 1; i <= candidateCount; i++) {
            if (candidates[i].voteCount > maxVotes) {
                maxVotes = candidates[i].voteCount;
                winnerId = i;
            }
        }

        winnerName = candidates[winnerId].name;
        winnerVotes = candidates[winnerId].voteCount;
    }
}
