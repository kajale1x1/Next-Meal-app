const express = require('express'); // Brings in express, allows the code to listen for requests coming from a web browser
const cors = require('cors'); //
const { open } =  require('sqlite');
const sqlite3 = require('sqlite3')
const path = require('path');

const app = express();

const PORT = 5000;

app.use(cors());

app.use(express.json());

let db;

async function connectDatabase() {
const dbPath = path.resolve(__dirname, 'CompFood.sqlite');
db = await open({
   filename: dbPath,
   driver: sqlite3.Database 
});

console.log("Connected directly to CompFood.sqlite database!")
}

connectDatabase();

app.get('/api/food', async (req, res) => {
    try {
        
        const data = await db.all('SELECT distinct restaurant FROM MENUSTAT LIMIT 10');

        res.json(data);
    } catch(error){
        console.error("Database Error:", error);
        res.status(500).json({ error: 'Database query failed.'});
    }
});

app.get('/api/restaurants', async (req, res) => {
    try{
        const query = 'SELECT DISTINCT restaurant from MENUSTAT ORDER BY restaurant ASC';
        const rows = await db.all(query);
        const restaurants = rows.map(row => row.restaurant);
        res.json(restaurants);
    } catch(error){
        console.error("Dropdown Error:", error);
        res.status(500).json({error: 'Failed to load restaurants'});    
    }
});
app.get('/api/search', async (req,res) => {
    try{
        const{restaurant, maxCalories} = req.query;
        if(!restaurant || !maxCalories) {
           return res.status(400).json({ error: 'Missing restaurant or maxCalories parameters' }); 
        }
        const query = 
        `SELECT restaurant,description,food_category,energy_amount FROM MENUSTAT 
        WHERE restaurant = ? AND CAST(energy_amount AS REAL) <= ?
        ORDER BY food_category ASC`;
    const results = await db.all(query, [restaurant, parseInt(maxCalories)]);
    res.json(results);
    }
    catch(error)
    {
        console.error("Search Error:", error);
        res.status(500).json({error: 'Search query failed'});
    }
});
app.listen(PORT, () => {
    console.log(`Backend server is running smoothly on http://localhost:${PORT}`);
});


