// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MusicCopyright {
    struct Song {
        uint256 id;
        string title;
        string ipfsHash;
        address owner;
        uint256 timestamp;
    }

    uint256 public songCount = 0;
    mapping(uint256 => Song) public songs;

    event SongRegistered(uint256 id, string title, address owner);

    // ✅ Add an explicit empty constructor
    constructor() {}

    function registerSong(string memory _title, string memory _ipfsHash) public {
        songCount++;
        songs[songCount] = Song(songCount, _title, _ipfsHash, msg.sender, block.timestamp);
        emit SongRegistered(songCount, _title, msg.sender);
    }

    function verifyOwnership(uint256 _id) public view returns (string memory, address, uint256) {
        Song memory s = songs[_id];
        return (s.title, s.owner, s.timestamp);
    }

    function transferOwnership(uint256 _id, address _newOwner) public {
        require(msg.sender == songs[_id].owner, "Not the owner!");
        songs[_id].owner = _newOwner;
    }
}
