//For mongodb DNS error
// const dns = require("node:dns");
// dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require('express');
const app = express();
const port = process.env.PORT || 5000;

// a mandatory express permission
app.use(express.json());

// Enable CORS for all routes
const cors = require('cors');
app.use(cors());

// Load environment variables from .env file
const dotenv = require('dotenv');
dotenv.config();

// ============== JWT =================
// const { createRemoteJWKSet, jwtVerify } = require('jose-cjs');

// //JSON Web Key Set
// const JWKS = createRemoteJWKSet(
//     new URL(`${process.env.CLIENT_URL}/api/auth/jwks`)
// );

// //middleware
// const verifyToken = async (req, res, next) => {
//     const authHeader = req.headers.authorization;

//     // console.log(authHeader);
//     // next();

//     if (!authHeader) {
//         // console.log("No auth header");
//         return res.status(401).json({ message: "Unauthorize" })
//     }
//     const token = authHeader.split(" ")[1];
//     if (!token) {
//         // console.log("No token found");
//         return res.status(401).json({ message: "Unauthorize" })
//     }

//     try {
//         const { payload } = await jwtVerify(token, JWKS);
//         // console.log("inside try block", payload);
//         return next()
//     } catch (error) {
//         console.error(error);
//         return res.status(403).json({ message: "Invalid token" })
//     }

// };

//================ mongodb =================
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

// Get the MongoDB URI from environment variables
const uri = process.env.MONGODB_URI;

// Created a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        // TODO: Comment this line before deploying the app to production
        // await client.connect();

        const db = client.db("Blood_Bridge");
        const bloodRequests = db.collection("bloodRequests");
        const donorUsersCollection = db.collection("user");
        // const bookingsCollection = db.collection("bookings");

        //================= Blood Bridge =================//
        app.get('/donation-requests', async (req, res) => {
            const donationRequests = await bloodRequests.find().toArray();
            res.json(donationRequests);
        });

        app.get('/dashboard/admin/users', async (req, res) => {
            const donorUsers = await donorUsersCollection.find().toArray();
            res.json(donorUsers);
        });
        app.get('/dashboard/volunteer/users', async (req, res) => {
            const donorUsers4volunteer = await donorUsersCollection.find().toArray();
            res.json(donorUsers4volunteer);
        });

        app.get('/donation-requests/:id', async (req, res) => {
            const id = req.params;
            // const {id} = req.params; // this is also same as above line
            // console.log(id);
            const singleDonationRequest = await bloodRequests.findOne({ _id: new ObjectId(id) });

            res.json(singleDonationRequest);
        });

        app.get('/dashboard/donor/:requesterEmail', async (req, res) => {
            const userEmailData = req.params.requesterEmail;
            // console.log(userEmailData);
            const emailWiseBloodRequests = (await bloodRequests.find({ requesterEmail: userEmailData }).sort({ _id: -1 })
                .limit(3).toArray()); // Get the first three requests for the user
            res.json(emailWiseBloodRequests); // Send the list of blood requests as a JSON response
        });
        app.get('/dashboard/donor/my-requests/:requesterEmail', async (req, res) => {
            const userEmailData = req.params.requesterEmail;
            // console.log(userEmailData);
            const emailWiseBloodRequests = await bloodRequests.find({ requesterEmail: userEmailData }).toArray();
            res.json(emailWiseBloodRequests); // Send the list of blood requests as a JSON response
        });

        app.post('/dashboard/donor/create-request', async (req, res) => {
            const requestData = req.body; // Assuming the booking data is sent in the request body
            const result4bloodRequests = await bloodRequests.insertOne(requestData);
            res.json(result4bloodRequests); // Send the result of the insertion back to the client
        });

        app.patch('/dashboard/admin/users/:id/block', async (req, res) => {
            const { id } = req.params;
            const updateData = req.body; // { isBlocked: true } or { isBlocked: false }
            const result4donorUsersCollection = await donorUsersCollection.updateOne(
                { _id: new ObjectId(id) },
                { $set: updateData }
            );
            res.json(result4donorUsersCollection);
        });

        app.patch('/dashboard/my-requests/:id/status', async (req, res) => {
            const { id } = req.params;
            const updateTableData = req.body; 
            const result4bloodRequests = await bloodRequests.updateOne(
                { _id: new ObjectId(id) },
                { $set: updateTableData }
            );
            res.json(result4bloodRequests);
        });

        app.patch('/dashboard/admin/users/:id/role', async (req, res) => {
            const { id } = req.params;
            const updateUserTableData = req.body; 
            const result4donorUsersCollection2 = await donorUsersCollection.updateOne(
                { _id: new ObjectId(id) },
                { $set: updateUserTableData }
            );
            res.json(result4donorUsersCollection2);
        });

        //================= Blood Bridge =================//

        // app.get('/doctor-appointments', async (req, res) => {
        //     const doctors = await doctorCollection.find().toArray();
        //     res.json(doctors);
        // });

        // app.get('/doctor-appointments/:id', async (req, res) => {
        //     const id = req.params;
        //     // const {id} = req.params; // this is also same as above line
        //     // console.log(id);
        //     const doctors = await doctorCollection.findOne({ _id: new ObjectId(id) });

        //     res.json(doctors);
        // });

        // app.get('/booking/:userEmail', async (req, res) => {
        //     const userEmailData = req.params.userEmail;
        //     // console.log(userEmailData);
        //     const bookings = await bookingsCollection.find({ userEmail: userEmailData }).toArray();

        //     res.json(bookings); // Send the list of bookings as a JSON response
        // });

        // app.patch('/booking/:id', async (req, res) => {
        //     const id = req.params; // Get the booking ID from the URL parameters
        //     const updateData = req.body; // Extract ID and update data from request body
        //     const result = await bookingsCollection.updateOne(
        //         { _id: new ObjectId(id) },
        //         { $set: updateData }
        //     );

        //     // console.log(updateData);
        //     res.json(result); // Send the result of the update back to the client
        // });
        // app.patch('/doctor-appointments/:id', async (req, res) => {
        //     const { id } = req.params; // Get the booking ID from the URL parameters
        //     // console.log(id);
        //     const updateRating = req.body; // Extract ID and update data from request body
        //     const result = await doctorCollection.updateOne(
        //         { id: id },
        //         { $set: updateRating }
        //     );

        //     // console.log(updateData);
        //     res.json(result); // Send the result of the update back to the client
        // });

        // app.delete('/booking/:id', async (req, res) => {
        //     const id = req.params; // Get the booking ID from the URL parameters
        //     const result = await bookingsCollection.deleteOne({ _id: new ObjectId(id) });
        //     res.json(result); // Send the result of the deletion back to the client
        // });

        // app.post('/booking', async (req, res) => {
        //     const bookingData = req.body; // Assuming the booking data is sent in the request body
        //     const result = await bookingsCollection.insertOne(bookingData);
        //     res.json(result); // Send the result of the insertion back to the client
        // });

        // Send a ping to confirm a successful connection
        // TODO: Comment this before deploying the app to production
        // await client.db("admin").command({ ping: 1 });
        // console.log("Pinged your deployment. You successfully connected to MongoDB!");

    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);


// This is a API route that    sends "Server is running well!" as a response when the root URL is accessed.
app.get('/', (req, res) => {
    res.send('Server is running well!'); // Send a response to the client
});

app.listen(port, () => { // This starts the server .
    console.log(`This app listening at http://localhost:${port}`);
});