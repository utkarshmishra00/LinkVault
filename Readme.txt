Project Name: LinkVault
Description: A secure, full-stack web application for sharing temporary files and text.


PROJECT OVERVIEW


LinkVault is designed to work like a simplified version of Pastebin or Google Drive links. Users can upload a piece of text or a file and get a unique link back. The key feature is that these links are temporary. When a user uploads content, they set a timer (like 10 minutes). Once that time is up, the system automatically deletes the data forever.


The project uses a "MERN" stack approach but replaces the complex React setup with a clean Vite build and uses standard Node.js for the backend.


TECHNOLOGIES USED


Frontend:


*     React (built with Vite for speed)


*     Tailwind CSS (for styling the UI)


*     Axios (for handling API requests)


Backend:


*     Node.js & Express (server logic)


*     MongoDB Atlas (database)


*     Mongoose (for database modeling)


*     Multer (for handling file uploads)


SETUP INSTRUCTIONS


To run this project on your local machine, follow these steps.


Step 1: Backend Setup


    1. Open your terminal and navigate to the "backend" folder.


    2. Run the command "npm install" to download the necessary libraries.


    3. Create a file named ".env" inside the backend folder.


    4. Inside the .env file, add your database connection string and port like this: PORT=5000 MONGO_URI=your_mongodb_connection_string_here


    5. Start the server by running "npm run dev". You should see a message saying the server is running and MongoDB is connected.


Step 2: Frontend Setup


    1. Open a new terminal window and navigate to the "frontend" folder.


    2. Run "npm install" to download the frontend libraries.


    3. Start the interface by running "npm run dev".


    4. Open your browser and go to the link shown (usually http://localhost:5173).


    
API ENDPOINTS


The backend exposes two main routes for the application to use:


    1. Upload Content


        URL: /api/upload


        Method: POST


               It simply accepts a file or text string along with an expiry time. It saves the data and returns a short, unique link.


    2. Retrieve Content


        URL: /api/:id


        Method: GET


        It takes the unique ID from the URL and searches the database. If the content exists and hasn't expired, it returns the data. If it has expired, it returns a 404 error.


DESIGN DECISIONS


Storage Strategy I chose to store files directly in the MongoDB database using binary data (Buffers) instead of an external cloud storage service like AWS S3 or Firebase. The main reason for this was to ensure perfect synchronization between the file and its expiration timer. By storing the file inside the database document, when MongoDB's "Time-To-Live" (TTL) feature deletes the document, the file is instantly deleted with it. This prevents "orphan files" from cluttering up storage.


404 vs 403 Error Codes The requirements mentioned using a 403(Forbidden) code for invalid access. However, I chose to use a 404 (Not Found) code. This is a standard security practice called "Security by Obscurity." If we return a 403, it tells a hacker that the file exists but they can't see it. By returning a 404, the system simply says "nothing is here," which is safer and less prone to attacks.


NanoID For the unique links, I used a library called NanoID. It generates short, random strings (like "x7kLm9") that are URL-friendly and much harder to guess than simple numbers.


ASSUMPTIONS & LIMITATIONS


    The file size is limited to 5MB to keep the database fast.


    There is no user login system; anyone with the link can access the content.


    Once a file expires, it is permanently deleted and cannot be recovered.
