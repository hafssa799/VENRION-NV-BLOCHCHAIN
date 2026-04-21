// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MediChain {
    address public admin;

    enum Role { None, Admin, Hospital, Doctor, Patient }
    enum RequestStatus { Pending, Accepted, Rejected }
    enum AppointmentStatus { Scheduled, Completed, Cancelled }

    struct User {
        string firstName;
        string lastName;
        string email;
        Role role;
        bool isRegistered;
        address registeredBy;
    }

    struct Record {
        uint256 id;
        string ipfsHash;
        address patient;
        address doctorOrHospital;
        uint256 timestamp;
        string summary;
        bool isPrescription;
    }

    struct ConsultationRequest {
        uint256 id;
        address patient;
        address doctor;
        RequestStatus status;
        uint256 timestamp;
    }

    struct Appointment {
        uint256 id;
        address patient;
        address doctor;
        uint256 date;
        string reason;
        AppointmentStatus status;
    }

    struct Treatment {
        uint256 id;
        address patient;
        string medicine;
        string dosage;
        string frequency;
        uint256 startDate;
        uint256 endDate;
        bool isActive;
    }

    struct AuditLog {
        uint256 id;
        address actor;
        string action;
        uint256 timestamp;
        address target;
    }

    mapping(address => User) public users;
    address[] public allUserAddresses;
    
    // Patient address => Doctor address => bool (Access granted)
    mapping(address => mapping(address => bool)) public patientToDoctorAccess;

    Record[] public records;
    mapping(address => uint256[]) public patientRecords;

    ConsultationRequest[] public consultationRequests;
    mapping(address => uint256[]) public userConsultationRequests;

    Appointment[] public appointments;
    mapping(address => uint256[]) public userAppointments;

    Treatment[] public treatments;
    mapping(address => uint256[]) public patientTreatments;

    AuditLog[] public auditLogs;

    // Events
    event UserRegistered(address indexed userAddress, Role role, string email);
    event AccessGranted(address indexed patient, address indexed doctor);
    event AccessRevoked(address indexed patient, address indexed doctor);
    event RecordAdded(uint256 indexed recordId, address indexed patient, address indexed doctorOrHospital, string ipfsHash, bool isPrescription);
    event ConsultationRequested(uint256 indexed requestId, address indexed patient, address indexed doctor);
    event ConsultationStatusUpdated(uint256 indexed requestId, RequestStatus status);
    event AppointmentCreated(uint256 indexed id, address indexed patient, address indexed doctor, uint256 date);
    event TreatmentAdded(uint256 indexed id, address indexed patient, string medicine);
    event ActivityLogged(address indexed actor, string action, address target);

    modifier onlyAdmin() {
        require(users[msg.sender].role == Role.Admin || msg.sender == admin, "Only admin can call this");
        _;
    }

    modifier onlyHospital() {
        require(users[msg.sender].role == Role.Hospital, "Only hospital can call this");
        _;
    }

    modifier onlyDoctor() {
        require(users[msg.sender].role == Role.Doctor, "Only doctor can call this");
        _;
    }

    modifier onlyPatient() {
        require(users[msg.sender].role == Role.Patient, "Only patient can call this");
        _;
    }

    constructor() {
        admin = msg.sender;
        users[msg.sender] = User({
            firstName: "Admin",
            lastName: "System",
            email: "admin@medichain.ai",
            role: Role.Admin,
            isRegistered: true,
            registeredBy: msg.sender
        });
        allUserAddresses.push(msg.sender);
        _logActivity(msg.sender, "System Initialized", address(0));
        emit UserRegistered(msg.sender, Role.Admin, "admin@medichain.ai");
    }

    function _logActivity(address _actor, string memory _action, address _target) internal {
        auditLogs.push(AuditLog({
            id: auditLogs.length,
            actor: _actor,
            action: _action,
            timestamp: block.timestamp,
            target: _target
        }));
        emit ActivityLogged(_actor, _action, _target);
    }

    // --- REGISTRATION ---

    function registerHospital(address _hospital, string memory _firstName, string memory _lastName, string memory _email) external onlyAdmin {
        require(!users[_hospital].isRegistered, "Address already registered");
        users[_hospital] = User({
            firstName: _firstName,
            lastName: _lastName,
            email: _email,
            role: Role.Hospital,
            isRegistered: true,
            registeredBy: msg.sender
        });
        allUserAddresses.push(_hospital);
        _logActivity(msg.sender, "Registered Hospital", _hospital);
        emit UserRegistered(_hospital, Role.Hospital, _email);
    }

    function registerDoctor(address _doctor, string memory _firstName, string memory _lastName, string memory _email) external onlyAdmin {
        require(!users[_doctor].isRegistered, "Address already registered");
        users[_doctor] = User({
            firstName: _firstName,
            lastName: _lastName,
            email: _email,
            role: Role.Doctor,
            isRegistered: true,
            registeredBy: msg.sender
        });
        allUserAddresses.push(_doctor);
        _logActivity(msg.sender, "Registered Doctor", _doctor);
        emit UserRegistered(_doctor, Role.Doctor, _email);
    }

    function registerPatient(string memory _firstName, string memory _lastName, string memory _email) external {
        require(!users[msg.sender].isRegistered, "Address already registered");
        users[msg.sender] = User({
            firstName: _firstName,
            lastName: _lastName,
            email: _email,
            role: Role.Patient,
            isRegistered: true,
            registeredBy: msg.sender
        });
        allUserAddresses.push(msg.sender);
        _logActivity(msg.sender, "Registered Patient", msg.sender);
        emit UserRegistered(msg.sender, Role.Patient, _email);
    }

    // --- ACCESS CONTROL ---

    function grantAccess(address _doctor) external onlyPatient {
        require(users[_doctor].role == Role.Doctor, "Can only grant access to a doctor");
        patientToDoctorAccess[msg.sender][_doctor] = true;
        _logActivity(msg.sender, "Granted Access", _doctor);
        emit AccessGranted(msg.sender, _doctor);
    }

    function revokeAccess(address _doctor) external onlyPatient {
        patientToDoctorAccess[msg.sender][_doctor] = false;
        _logActivity(msg.sender, "Revoked Access", _doctor);
        emit AccessRevoked(msg.sender, _doctor);
    }

    // --- RECORDS ---

    function addRecord(address _patient, string memory _ipfsHash, string memory _summary, bool _isPrescription) external {
        require(
            users[msg.sender].role == Role.Doctor || users[msg.sender].role == Role.Hospital,
            "Only doctor or hospital can add records"
        );
        require(users[_patient].role == Role.Patient, "Target must be a patient");
        
        if (users[msg.sender].role == Role.Doctor) {
            require(patientToDoctorAccess[_patient][msg.sender], "Doctor does not have access to this patient");
        }

        uint256 newRecordId = records.length;
        records.push(Record({
            id: newRecordId,
            ipfsHash: _ipfsHash,
            patient: _patient,
            doctorOrHospital: msg.sender,
            timestamp: block.timestamp,
            summary: _summary,
            isPrescription: _isPrescription
        }));

        patientRecords[_patient].push(newRecordId);
        _logActivity(msg.sender, "Added Record", _patient);
        emit RecordAdded(newRecordId, _patient, msg.sender, _ipfsHash, _isPrescription);
    }

    function getPatientRecords(address _patient) external view returns (Record[] memory) {
        require(
            msg.sender == _patient || 
            (users[msg.sender].role == Role.Doctor && patientToDoctorAccess[_patient][msg.sender]) ||
            users[msg.sender].role == Role.Admin,
            "Access denied"
        );

        uint256[] memory recordIds = patientRecords[_patient];
        Record[] memory pRecords = new Record[](recordIds.length);
        
        for (uint256 i = 0; i < recordIds.length; i++) {
            pRecords[i] = records[recordIds[i]];
        }
        
        return pRecords;
    }

    // --- APPOINTMENTS ---

    function createAppointment(address _patient, uint256 _date, string memory _reason) external onlyDoctor {
        require(users[_patient].role == Role.Patient, "Target must be a patient");
        uint256 appId = appointments.length;
        appointments.push(Appointment({
            id: appId,
            patient: _patient,
            doctor: msg.sender,
            date: _date,
            reason: _reason,
            status: AppointmentStatus.Scheduled
        }));
        userAppointments[_patient].push(appId);
        userAppointments[msg.sender].push(appId);
        _logActivity(msg.sender, "Created Appointment", _patient);
        emit AppointmentCreated(appId, _patient, msg.sender, _date);
    }

    function updateAppointmentStatus(uint256 _id, AppointmentStatus _status) external {
        require(_id < appointments.length, "Invalid ID");
        require(appointments[_id].doctor == msg.sender || appointments[_id].patient == msg.sender, "Not authorized");
        appointments[_id].status = _status;
        _logActivity(msg.sender, "Updated Appointment Status", appointments[_id].patient);
    }

    function getMyAppointments() external view returns (Appointment[] memory) {
        uint256[] memory ids = userAppointments[msg.sender];
        Appointment[] memory myApps = new Appointment[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            myApps[i] = appointments[ids[i]];
        }
        return myApps;
    }

    // --- TREATMENTS ---

    function addTreatment(address _patient, string memory _medicine, string memory _dosage, string memory _frequency, uint256 _start, uint256 _end) external onlyDoctor {
        require(users[_patient].role == Role.Patient, "Target must be a patient");
        uint256 tId = treatments.length;
        treatments.push(Treatment({
            id: tId,
            patient: _patient,
            medicine: _medicine,
            dosage: _dosage,
            frequency: _frequency,
            startDate: _start,
            endDate: _end,
            isActive: true
        }));
        patientTreatments[_patient].push(tId);
        _logActivity(msg.sender, "Added Treatment", _patient);
        emit TreatmentAdded(tId, _patient, _medicine);
    }

    function getPatientTreatments(address _patient) external view returns (Treatment[] memory) {
        require(msg.sender == _patient || patientToDoctorAccess[_patient][msg.sender], "Access denied");
        uint256[] memory ids = patientTreatments[_patient];
        Treatment[] memory pTreatments = new Treatment[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            pTreatments[i] = treatments[ids[i]];
        }
        return pTreatments;
    }

    // --- AUDIT & REPORTS ---

    function getAuditLogs() external view onlyAdmin returns (AuditLog[] memory) {
        return auditLogs;
    }

    function getSystemStats() external view returns (uint256 totalUsers, uint256 totalRecords, uint256 totalAppointments) {
        return (allUserAddresses.length, records.length, appointments.length);
    }

    // --- EXISTING METHODS ---

    function requestConsultation(address _doctor) external onlyPatient {
        require(users[_doctor].role == Role.Doctor, "Target must be a doctor");
        uint256 requestId = consultationRequests.length;
        consultationRequests.push(ConsultationRequest({
            id: requestId,
            patient: msg.sender,
            doctor: _doctor,
            status: RequestStatus.Pending,
            timestamp: block.timestamp
        }));
        userConsultationRequests[msg.sender].push(requestId);
        userConsultationRequests[_doctor].push(requestId);
        emit ConsultationRequested(requestId, msg.sender, _doctor);
    }

    function updateRequestStatus(uint256 _requestId, RequestStatus _status) external onlyDoctor {
        require(_requestId < consultationRequests.length, "Invalid request ID");
        require(consultationRequests[_requestId].doctor == msg.sender, "Not your request");
        require(consultationRequests[_requestId].status == RequestStatus.Pending, "Already processed");
        consultationRequests[_requestId].status = _status;
        if (_status == RequestStatus.Accepted) {
            patientToDoctorAccess[consultationRequests[_requestId].patient][msg.sender] = true;
        }
        emit ConsultationStatusUpdated(_requestId, _status);
    }

    function getMyRequests() external view returns (ConsultationRequest[] memory) {
        uint256[] memory requestIds = userConsultationRequests[msg.sender];
        ConsultationRequest[] memory myRequests = new ConsultationRequest[](requestIds.length);
        for (uint256 i = 0; i < requestIds.length; i++) {
            myRequests[i] = consultationRequests[requestIds[i]];
        }
        return myRequests;
    }

    function getAllUsers() external view returns (address[] memory) {
        return allUserAddresses;
    }

    function getUserByAddress(address _user) external view returns (User memory) {
        return users[_user];
    }
}
