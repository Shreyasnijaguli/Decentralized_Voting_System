// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract TransparentVote {
    address public owner;
    
    // Mapping from hashed voter ID to true if they have voted
    mapping(bytes32 => bool) public hasVoted;
    
    // Mapping from candidate ID to total votes
    mapping(uint256 => uint256) public candidateVotes;

    // Optional: flag to stop the voting process
    bool public votingActive = true;

    // Events for transparency and real-time listening
    event VoteCast(uint256 indexed candidateId, bytes32 indexed voterHash, uint256 timestamp);
    event VotingStatusChanged(bool status);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not authorized");
        _;
    }

    modifier onlyIfActive() {
        require(votingActive, "Voting is currently paused");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function castVote(bytes32 voterHash, uint256 candidateId) external onlyIfActive {
        // Enforce one vote per userHash
        require(!hasVoted[voterHash], "User has already voted");

        hasVoted[voterHash] = true;
        candidateVotes[candidateId]++;

        emit VoteCast(candidateId, voterHash, block.timestamp);
    }

    function toggleVoting(bool _status) external onlyOwner {
        votingActive = _status;
        emit VotingStatusChanged(_status);
    }

    function getVotesForCandidate(uint256 candidateId) external view returns (uint256) {
        return candidateVotes[candidateId];
    }
}
