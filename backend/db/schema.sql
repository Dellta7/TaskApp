-- MySQL schema cho TaskApp

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  role ENUM('employee', 'manager') NOT NULL,
  email VARCHAR(255) NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  type ENUM('personal', 'task', 'meeting') NOT NULL,
  status ENUM('todo', 'in_progress', 'done') NOT NULL DEFAULT 'todo',
  priority ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
  createdByUserId INT NOT NULL,
  managerUserId INT NULL,
  assigneeUserId INT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_tasks_createdBy FOREIGN KEY (createdByUserId) REFERENCES users(id),
  CONSTRAINT fk_tasks_manager FOREIGN KEY (managerUserId) REFERENCES users(id),
  CONSTRAINT fk_tasks_assignee FOREIGN KEY (assigneeUserId) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS working_times (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  taskId INT NULL,
  startTime DATETIME NOT NULL,
  endTime DATETIME NOT NULL,
  note VARCHAR(255) NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_working_times_user FOREIGN KEY (userId) REFERENCES users(id),
  CONSTRAINT fk_working_times_task FOREIGN KEY (taskId) REFERENCES tasks(id)
);
