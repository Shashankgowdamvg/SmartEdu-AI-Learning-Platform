
-- Delete the duplicate/older set of modules for Web Development with React
DELETE FROM course_modules WHERE id IN (
  '2dca2877-530a-42ab-9e3b-bf853e13b721',  -- React Fundamentals (dup of HTML/CSS/JS Essentials at index 0)
  '8d808d9b-49d9-4ba3-95c4-557ad5c8f9b2',  -- Hooks & State Management (dup of React Core Concepts at index 1)
  '0b2f0894-c447-4490-acc8-c57501b502c3',  -- Routing & Navigation (dup of Advanced Hooks at index 2)
  '2d06e203-e833-4016-ab06-88a0e3d56258',  -- API Integration (dup of Routing/Forms/API at index 3)
  '158a2b0d-1109-4ea3-9a11-a8f9cfe98e3d'   -- Deployment & Performance (dup of Styling/Testing at index 4)
);
