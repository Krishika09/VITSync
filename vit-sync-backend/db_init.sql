DROP DATABASE IF EXISTS vit_sync;
CREATE DATABASE vit_sync;
USE vit_sync;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    owner_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    project_type VARCHAR(50),
    difficulty VARCHAR(50),
    description TEXT,
    location VARCHAR(255),
    phone VARCHAR(30),
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE collaborators (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    user_id INT NOT NULL,
    role VARCHAR(100),
    message TEXT,
    status VARCHAR(30) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT INTO users (first_name, last_name, email, password_hash)
VALUES 
('Krishika', 'Sureka', 'krishika@example.com', 'testpasswordhash'),
('Aarav', 'Patel', 'aarav@example.com', 'testpasswordhash'),
('Ishita', 'Mehta', 'ishita@example.com', 'testpasswordhash'),
('Rahul', 'Verma', 'rahul@example.com', 'testpasswordhash'),
('Sneha', 'Rao', 'sneha@example.com', 'testpasswordhash');

INSERT INTO projects (owner_id, title, category, project_type, difficulty, description, location, phone, image_url)
VALUES
(1, 'Smart Garden System', 'IoT', 'Hardware & Software', 'Intermediate', 'IoT-based plant monitoring and irrigation system with sensors and real-time data.', 'VIT Campus', '9876543210', 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6'),
(1, 'DIY Drone Kit', 'Hardware', 'Hardware', 'Advanced', 'Custom-built drone with programmable flight control and camera stabilization.', 'VIT Campus', '9876543210', 'https://images.unsplash.com/photo-1512820790803-83ca734da794'),
(2, 'AI Chatbot for Students', 'AI', 'Software', 'Beginner', 'A chatbot that helps students with campus queries using simple NLP.', 'VIT Chennai', '9876501234', 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d'),
(2, 'E-Library Platform', 'Web Development', 'Software', 'Intermediate', 'Web app that lets students borrow, review, and suggest books online.', 'VIT Vellore', '9898012345', 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f'),
(3, 'Smart Waste Bin', 'IoT', 'Hardware', 'Intermediate', 'IoT-enabled smart bin that alerts when full and tracks waste collection data.', 'VIT Chennai', '9876598765', 'https://images.unsplash.com/photo-1547082299-de196ea013d6'),
(4, 'Peer Learning Network', 'Web Development', 'Software', 'Beginner', 'Platform connecting students based on skills and interests for peer learning.', 'VIT Vellore', '9988776655', 'https://images.unsplash.com/photo-1498050108023-c5249f4df085'),
(4, 'Automated Attendance System', 'AI', 'Software', 'Advanced', 'Facial recognition-based attendance tracking for classrooms.', 'VIT Chennai', '9876532109', 'https://images.unsplash.com/photo-1607746882042-944635dfe10e'),
(5, 'Eco Energy Monitor', 'IoT', 'Hardware & Software', 'Intermediate', 'System that tracks home electricity usage and provides savings recommendations.', 'VIT Campus', '9865321478', 'https://images.unsplash.com/photo-1518779578993-ec3579fee39f'),
(5, 'Virtual Reality Tour of VIT', 'AR/VR', 'Software', 'Advanced', 'A VR experience allowing virtual campus exploration for new students.', 'VIT Vellore', '9823456789', 'https://images.unsplash.com/photo-1605379399642-870262d3d051');

INSERT INTO collaborators (project_id, user_id, role, message, status)
VALUES
(1, 2, 'Backend Developer', 'Interested in working on data integration.', 'approved'),
(1, 3, 'UI/UX Designer', 'Can improve dashboard design.', 'pending'),
(2, 4, 'Flight Control Engineer', 'I have experience in drones.', 'approved'),
(3, 1, 'Mentor', 'Would love to guide this project.', 'approved'),
(4, 5, 'Frontend Developer', 'Skilled in React, can contribute.', 'pending'),
(5, 2, 'Data Analyst', 'Can add data visualization.', 'approved'),
(6, 3, 'Hardware Engineer', 'Can handle sensors and connectivity.', 'approved'),
(7, 5, 'Marketing Lead', 'Can help launch and promote it.', 'pending'),
(8, 1, 'Tester', 'Can test facial recognition models.', 'approved'),
(10, 4, '3D Artist', 'I can model the VR campus environment.', 'approved');
