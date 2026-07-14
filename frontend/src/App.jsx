import { useState, useEffect } from 'react';
function App() {
  //Smart Storage Bins (States) ---
  const [restaurants, setRestaurants] = useState([]); //Holds the full list of restaurant names for the dropdown
  const [searchResults, setSearchResults] = useState([]); //Holds the array of matching meals returned from a search
  
  const [selectedRestaurant, setSelectedRestaurant] = useState(''); //Tracks what restaurant the user picked
  const [calorieInput, setCalorieInput] = useState(''); //Tracks the whole number(integer) the user typed

  const [loadingDropdown, setLoadingDropdown] = useState(true); //Is the dropdown list still fetching on load?
  const [searching, setSearching] = useState(false);    //Is the search query currently executing?
  const [dropdownError, setDropdownError] = useState(null);
   
  //Automatic Trigger: Load Dropdown Menu
  useEffect(() =>{
          fetch('http://localhost:5000/api/restaurants')
            .then((response) => {
              if(!response.ok) {
                throw new Error('Failed to load restaurant dropdown list from server.');
              }
              return response.json();
            })
            .then((data) => {
              setRestaurants(data);
              setLoadingDropdown(false);
            })
            .catch((err) => {
              setDropdownError(err.message);
              setLoadingDropdown(false);
            });
  },[]);

  const handleSearchSubmit = (event) => {
    event.preventDefault(); //Stop the web browser from refreshing the entire page on form submit

    // Quick validation check
    if(!selectedRestaurant || !calorieInput) {
      alert('Please choose a restaurant and provide a calorie limit first!');
      return;
    }
    setSearching(true); 
    fetch(`http://localhost:5000/api/search?restaurant=${encodeURIComponent(selectedRestaurant)}&maxCalories=${calorieInput}`)
     .then((response) => {
      if(!response.ok){
        throw new Error('Search failed on the server.');
      }
      return response.json();
     })
     .then((data)=>{
      setSearchResults(data);
      setSearching(false);
     })
     .catch((err) => {
      setDropdownError(err.message);
      setLoadingDropdown(false);
     });
    };
  

  if (loadingDropdown) {
    return <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>Setting up your layout configurations...</div>;
  }
  if (dropdownError) {
    return <div style={{ padding: '20px', color: 'red', fontFamily: 'sans-serif' }}>Error: {dropdownError}</div>;
  }
    // --- 6. The Web Page Visual Layout ---
  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif', maxWidth: '750px', margin: '0 auto' }}>
      <h1 style={{ color: '#222' }}>Next Meal</h1>
      
      {/* The Sentence Form Component */}
      <form onSubmit={handleSearchSubmit} style={{ 
        backgroundColor: '#94b1d3', 
        padding: '30px', 
        borderRadius: '12px', 
        border: '1px solid #e2e2e2',
        fontSize: '20px',
        lineHeight: '2.2',
        color: '#444'
      }}>
        <span>I want to eat at </span>
        
        {/* Dynamic Dropdown List */}
        <select 
          value={selectedRestaurant} 
          onChange={(e) => setSelectedRestaurant(e.target.value)}
          style={{ padding: '8px 12px', fontSize: '16px', borderRadius: '6px', cursor: 'pointer', border: '1px solid #ccc' }}
        >
          <option value="">-- Select a Restaurant --</option>
          {restaurants.map((name, index) => (
            <option key={index} value={name}>{name}</option>
          ))}
        </select>

        <span> and the meal should be under </span>
        {/* Numeric Textbox Input */}
        <input 
          type="text" 
          placeholder="e.g. 500" 
          value={calorieInput}
          onChange={(e) => {
            const rawValue = e.target.value;
            // REGULAR EXPRESSION RULE: Only allow the change if it is empty OR exclusively positive integers
            if (rawValue === '' || /^\d+$/.test(rawValue)) {
              setCalorieInput(rawValue); 
            }
          }}
          style={{ padding: '8px', fontSize: '16px', borderRadius: '6px', width: '90px', textAlign: 'center', border: '1px solid #ccc' }}
        />

        <span> Calories.</span>

        {/* Submit Button */}
        <button 
          type="submit" 
          style={{ 
            display: 'block', 
            marginTop: '25px', 
            padding: '12px 28px', 
            fontSize: '16px', 
            backgroundColor: '#0070f3', 
            color: 'white', 
            border: 'none', 
            borderRadius: '6px', 
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          {searching ? 'Searching Database...' : 'Find My Meal'}
        </button>
      </form>

      {/* --- Results Section --- */}
      <h2 style={{ marginTop: '40px', borderBottom: '2px solid #eaeaea', paddingBottom: '10px' }}>Matching Menu Options</h2>
      
      {searchResults.length === 0 ? (
        <p style={{ color: '#666', fontStyle: 'italic' }}>No items displayed yet. Choose a restaurant and calories, then click search.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
          {searchResults.map((meal, index) => (
            <div 
              key={index} 
              style={{ 
                padding: '15px 20px', 
                border: '1px solid #eaeaea', 
                borderRadius: '8px', 
                backgroundColor: '#ffffff',
                boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
              }}
            >
              {/* This extracts the exact columns you wrote in your backend SQL query */}
              <h3 style={{ margin: '0 0 5px 0', color: '#0070f3' }}>{meal.description}</h3>
              <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
                <strong>Category:</strong> {meal.food_category} | <strong>Calories:</strong> {meal.energy_amount}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
export default App;
 