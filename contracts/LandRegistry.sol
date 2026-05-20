// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title LandRegistry
 * @dev Blockchain-based Land Registration Smart Contract
 * @notice This contract stores immutable land ownership records with document hashes
 * Features:
 * - Immutable land ownership data
 * - Complete ownership transfer history
 * - Document hash storage (IPFS hashes) for tamper-proof verification
 * - Transparent access - anyone can view records by survey number
 * - DOR (Department of Revenue) authentication for secure operations
 */
contract LandRegistry {
    
    // ============ Structs ============
    
    struct Document {
        string ipfsHash;        // IPFS hash of the document
        string fileName;        // Original file name
        string fileType;        // MIME type of the file
        uint256 uploadedAt;     // Timestamp of upload
        bool exists;            // Whether document exists
    }
    
    struct LandRecord {
        uint256 id;
        string surveyNumber;    // Unique survey number of the property
        address owner;          // Current owner's wallet address
        string ownerName;       // Owner's name for display
        Document encumbrance;   // Encumbrance Certificate
        Document passbook;      // Passbook document
        Document saleDeed;      // Registration/Sale Deed
        uint256 createdAt;      // When record was created
        bool exists;            // Whether record exists
    }
    
    struct OwnershipHistory {
        address previousOwner;
        address newOwner;
        string previousOwnerName;
        string newOwnerName;
        uint256 transferredAt;
        string transferReason;
    }
    
    struct DORCredential {
        string dorId;
        bytes32 passwordHash; // Hashed password for security
        bool isActive;
        uint256 createdAt;
    }
    
    // ============ State Variables ============
    
    address public admin;
    uint256 public totalRecords;
    
    // Mapping from survey number to land record
    mapping(string => LandRecord) public landRecords;
    
    // Mapping from survey number to ownership history array
    mapping(string => OwnershipHistory[]) public ownershipHistory;
    
    // Mapping to track all survey numbers
    string[] public allSurveyNumbers;
    
    // Mapping from owner address to their survey numbers
    mapping(address => string[]) public ownerProperties;
    
    mapping(string => DORCredential) public dorCredentials;
    string[] public allDORIds;
    
    // ============ Events ============
    
    event LandRecordCreated(
        uint256 indexed id,
        string surveyNumber,
        address indexed owner,
        string ownerName,
        uint256 timestamp
    );
    
    event DocumentUploaded(
        string indexed surveyNumber,
        string docType,
        string ipfsHash,
        address indexed uploader,
        uint256 timestamp
    );
    
    event OwnershipTransferred(
        string indexed surveyNumber,
        address indexed previousOwner,
        address indexed newOwner,
        uint256 timestamp
    );
    
    event DORRegistered(string indexed dorId, uint256 timestamp);
    
    // ============ Modifiers ============
    
    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }
    
    modifier onlyOwner(string memory _surveyNumber) {
        require(landRecords[_surveyNumber].exists, "Land record does not exist");
        require(landRecords[_surveyNumber].owner == msg.sender, "Only owner can perform this action");
        _;
    }
    
    modifier recordExists(string memory _surveyNumber) {
        require(landRecords[_surveyNumber].exists, "Land record does not exist");
        _;
    }
    
    modifier recordDoesNotExist(string memory _surveyNumber) {
        require(!landRecords[_surveyNumber].exists, "Land record already exists");
        _;
    }
    
    // ============ Constructor ============
    
    constructor() {
        admin = msg.sender;
        totalRecords = 0;
        
        _registerDOR("TS-HYD-133/2-0xA3F92B1", keccak256(abi.encodePacked("TSHYD@1332!A3F")));
        _registerDOR("TN-CBE-78/5C-0x9D128F4", keccak256(abi.encodePacked("TNCBE@785C!9D1")));
        _registerDOR("KA-MYS-90/1A-0xF55C21A", keccak256(abi.encodePacked("KAMYS@901A!F55")));
        _registerDOR("AP-VJW-220/7B-0xD845FF1", keccak256(abi.encodePacked("APVJW@2207B!D84")));
        _registerDOR("GJ-SRT-12/3D-0x7BB221E", keccak256(abi.encodePacked("GJSRT@123D!7BB")));
    }
    
    // ============ Main Functions ============
    
    /**
     * @dev Create a new land record with a unique survey number
     * @param _surveyNumber Unique survey number for the property
     * @param _ownerName Name of the property owner
     */
    function createLandRecord(
        string memory _surveyNumber,
        string memory _ownerName
    ) external recordDoesNotExist(_surveyNumber) {
        require(bytes(_surveyNumber).length > 0, "Survey number cannot be empty");
        require(bytes(_ownerName).length > 0, "Owner name cannot be empty");
        
        totalRecords++;
        
        LandRecord storage newRecord = landRecords[_surveyNumber];
        newRecord.id = totalRecords;
        newRecord.surveyNumber = _surveyNumber;
        newRecord.owner = msg.sender;
        newRecord.ownerName = _ownerName;
        newRecord.createdAt = block.timestamp;
        newRecord.exists = true;
        
        allSurveyNumbers.push(_surveyNumber);
        ownerProperties[msg.sender].push(_surveyNumber);
        
        emit LandRecordCreated(totalRecords, _surveyNumber, msg.sender, _ownerName, block.timestamp);
    }
    
    /**
     * @dev Upload encumbrance certificate document
     * @notice Once uploaded, document cannot be modified (immutable)
     */
    function uploadEncumbrance(
        string memory _surveyNumber,
        string memory _ipfsHash,
        string memory _fileName,
        string memory _fileType
    ) external onlyOwner(_surveyNumber) {
        require(!landRecords[_surveyNumber].encumbrance.exists, "Encumbrance already uploaded - cannot modify");
        require(bytes(_ipfsHash).length > 0, "IPFS hash cannot be empty");
        
        landRecords[_surveyNumber].encumbrance = Document({
            ipfsHash: _ipfsHash,
            fileName: _fileName,
            fileType: _fileType,
            uploadedAt: block.timestamp,
            exists: true
        });
        
        emit DocumentUploaded(_surveyNumber, "encumbrance", _ipfsHash, msg.sender, block.timestamp);
    }
    
    /**
     * @dev Upload passbook document
     * @notice Once uploaded, document cannot be modified (immutable)
     */
    function uploadPassbook(
        string memory _surveyNumber,
        string memory _ipfsHash,
        string memory _fileName,
        string memory _fileType
    ) external onlyOwner(_surveyNumber) {
        require(!landRecords[_surveyNumber].passbook.exists, "Passbook already uploaded - cannot modify");
        require(bytes(_ipfsHash).length > 0, "IPFS hash cannot be empty");
        
        landRecords[_surveyNumber].passbook = Document({
            ipfsHash: _ipfsHash,
            fileName: _fileName,
            fileType: _fileType,
            uploadedAt: block.timestamp,
            exists: true
        });
        
        emit DocumentUploaded(_surveyNumber, "passbook", _ipfsHash, msg.sender, block.timestamp);
    }
    
    /**
     * @dev Upload sale deed document
     * @notice Once uploaded, document cannot be modified (immutable)
     */
    function uploadSaleDeed(
        string memory _surveyNumber,
        string memory _ipfsHash,
        string memory _fileName,
        string memory _fileType
    ) external onlyOwner(_surveyNumber) {
        require(!landRecords[_surveyNumber].saleDeed.exists, "Sale Deed already uploaded - cannot modify");
        require(bytes(_ipfsHash).length > 0, "IPFS hash cannot be empty");
        
        landRecords[_surveyNumber].saleDeed = Document({
            ipfsHash: _ipfsHash,
            fileName: _fileName,
            fileType: _fileType,
            uploadedAt: block.timestamp,
            exists: true
        });
        
        emit DocumentUploaded(_surveyNumber, "saleDeed", _ipfsHash, msg.sender, block.timestamp);
    }
    
    /**
     * @dev Transfer ownership of land to a new owner
     * @notice Maintains complete ownership history on blockchain
     */
    function transferOwnership(
        string memory _surveyNumber,
        address _newOwner,
        string memory _newOwnerName,
        string memory _reason
    ) external onlyOwner(_surveyNumber) {
        require(_newOwner != address(0), "New owner cannot be zero address");
        require(_newOwner != msg.sender, "Cannot transfer to yourself");
        require(bytes(_newOwnerName).length > 0, "New owner name cannot be empty");
        
        LandRecord storage record = landRecords[_surveyNumber];
        
        // Store ownership history
        ownershipHistory[_surveyNumber].push(OwnershipHistory({
            previousOwner: record.owner,
            newOwner: _newOwner,
            previousOwnerName: record.ownerName,
            newOwnerName: _newOwnerName,
            transferredAt: block.timestamp,
            transferReason: _reason
        }));
        
        // Update owner properties mapping
        _removeFromOwnerProperties(record.owner, _surveyNumber);
        ownerProperties[_newOwner].push(_surveyNumber);
        
        // Update record
        address previousOwner = record.owner;
        record.owner = _newOwner;
        record.ownerName = _newOwnerName;
        
        emit OwnershipTransferred(_surveyNumber, previousOwner, _newOwner, block.timestamp);
    }
    
    function _registerDOR(string memory _dorId, bytes32 _passwordHash) internal {
        dorCredentials[_dorId] = DORCredential({
            dorId: _dorId,
            passwordHash: _passwordHash,
            isActive: true,
            createdAt: block.timestamp
        });
        allDORIds.push(_dorId);
        emit DORRegistered(_dorId, block.timestamp);
    }
    
    function authenticateDOR(string memory _dorId, string memory _password) 
        external 
        view 
        returns (bool) 
    {
        DORCredential storage credential = dorCredentials[_dorId];
        if (!credential.isActive) return false;
        
        bytes32 providedHash = keccak256(abi.encodePacked(_password));
        return credential.passwordHash == providedHash;
    }
    
    // ============ View Functions (Transparent - Anyone Can Access) ============
    
    /**
     * @dev Get land record by survey number
     * @notice Blockchain transparency - anyone can view records
     */
    function getLandRecord(string memory _surveyNumber) 
        external 
        view 
        recordExists(_surveyNumber) 
        returns (
            uint256 id,
            string memory surveyNumber,
            address owner,
            string memory ownerName,
            uint256 createdAt
        ) 
    {
        LandRecord storage record = landRecords[_surveyNumber];
        return (
            record.id,
            record.surveyNumber,
            record.owner,
            record.ownerName,
            record.createdAt
        );
    }
    
    /**
     * @dev Get encumbrance certificate details
     * @notice Anyone can view - blockchain transparency
     */
    function getEncumbrance(string memory _surveyNumber)
        external
        view
        recordExists(_surveyNumber)
        returns (
            string memory ipfsHash,
            string memory fileName,
            string memory fileType,
            uint256 uploadedAt,
            bool exists
        )
    {
        Document storage doc = landRecords[_surveyNumber].encumbrance;
        return (doc.ipfsHash, doc.fileName, doc.fileType, doc.uploadedAt, doc.exists);
    }
    
    /**
     * @dev Get passbook details
     * @notice Anyone can view - blockchain transparency
     */
    function getPassbook(string memory _surveyNumber)
        external
        view
        recordExists(_surveyNumber)
        returns (
            string memory ipfsHash,
            string memory fileName,
            string memory fileType,
            uint256 uploadedAt,
            bool exists
        )
    {
        Document storage doc = landRecords[_surveyNumber].passbook;
        return (doc.ipfsHash, doc.fileName, doc.fileType, doc.uploadedAt, doc.exists);
    }
    
    /**
     * @dev Get sale deed details
     * @notice Anyone can view - blockchain transparency
     */
    function getSaleDeed(string memory _surveyNumber)
        external
        view
        recordExists(_surveyNumber)
        returns (
            string memory ipfsHash,
            string memory fileName,
            string memory fileType,
            uint256 uploadedAt,
            bool exists
        )
    {
        Document storage doc = landRecords[_surveyNumber].saleDeed;
        return (doc.ipfsHash, doc.fileName, doc.fileType, doc.uploadedAt, doc.exists);
    }
    
    /**
     * @dev Get ownership history for a property
     * @notice Complete transfer history is publicly viewable
     */
    function getOwnershipHistory(string memory _surveyNumber)
        external
        view
        recordExists(_surveyNumber)
        returns (OwnershipHistory[] memory)
    {
        return ownershipHistory[_surveyNumber];
    }
    
    /**
     * @dev Get all survey numbers (for searching)
     */
    function getAllSurveyNumbers() external view returns (string[] memory) {
        return allSurveyNumbers;
    }
    
    /**
     * @dev Get properties owned by an address
     */
    function getOwnerProperties(address _owner) external view returns (string[] memory) {
        return ownerProperties[_owner];
    }
    
    /**
     * @dev Check if a survey number exists
     */
    function surveyNumberExists(string memory _surveyNumber) external view returns (bool) {
        return landRecords[_surveyNumber].exists;
    }
    
    // ============ Internal Functions ============
    
    function _removeFromOwnerProperties(address _owner, string memory _surveyNumber) internal {
        string[] storage properties = ownerProperties[_owner];
        for (uint256 i = 0; i < properties.length; i++) {
            if (keccak256(bytes(properties[i])) == keccak256(bytes(_surveyNumber))) {
                properties[i] = properties[properties.length - 1];
                properties.pop();
                break;
            }
        }
    }
}
