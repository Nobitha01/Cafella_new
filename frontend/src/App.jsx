import React, { useState, useEffect } from 'react';

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [newItem, setNewItem] = useState({
    name: '',
    category: 'Cookie',
    price: '',
    description: '',
    image: ''
  });

  const fetchProducts = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/products');
      const data = await res.json();
      setProducts(data);
    } catch (err) {
      console.error('Error fetching menu items:', err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const addToCart = (product) => {
    setCart([...cart, product]);
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + Number(item.price), 0);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
      });
      if (res.ok) {
        alert('🎉 New item added to live menu!');
        setNewItem({ name: '', category: 'Cookie', price: '', description: '', image: '' });
        fetchProducts();
      }
    } catch (err) {
      alert('Error adding item');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Delete this item permanently from the database?')) {
      await fetch(`http://localhost:5000/api/products/${id}`, { method: 'DELETE' });
      fetchProducts();
    }
  };

  const handleCheckout = async () => {
    const totalAmount = calculateTotal();
    if (totalAmount === 0) return alert('Your cart is empty!');

    try {
      const orderRes = await fetch('http://localhost:5000/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: totalAmount })
      });
      const orderData = await orderRes.json();

      const options = {
        key: 'rzp_test_YOUR_KEY_ID_HERE',
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Crumb & Fudge',
        description: 'Cookie & Brownie Order Payment',
        order_id: orderData.id,
        handler: async (response) => {
          const verifyRes = await fetch('http://localhost:5000/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(response)
          });
          const verifyData = await verifyRes.json();
          if (verifyData.status === 'success') {
            alert('🎉 Payment Successful! Payment ID: ' + response.razorpay_payment_id);
            setCart([]);
          } else {
            alert('❌ Payment Verification Failed');
          }
        },
        theme: { color: '#3B2314' }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      alert('Payment processing failed. Ensure backend is running.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF4EF] text-[#3B2314] font-sans antialiased">
      <nav className="bg-[#3B2314] text-white px-4 sm:px-8 py-4 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <a href="#" className="text-xl sm:text-2xl font-black text-[#E6A15C]">
            Crumb & Fudge 🍪
          </a>

          <div className="hidden md:flex items-center space-x-6">
            <button
              onClick={() => setIsAdmin(!isAdmin)}
              className="text-xs bg-[#5C3D2E] hover:bg-[#6B4E3D] px-3 py-1.5 rounded-lg transition"
            >
              {isAdmin ? 'Exit Admin Mode' : 'Admin Panel'}
            </button>
            <button
              onClick={handleCheckout}
              className="bg-[#D97706] hover:bg-[#B45309] text-white font-bold px-5 py-2 rounded-full transition shadow-sm"
            >
              Pay ₹{calculateTotal()} ({cart.length})
            </button>
          </div>

          <div className="md:hidden flex items-center space-x-3">
            <button
              onClick={handleCheckout}
              className="bg-[#D97706] text-white px-3.5 py-1.5 rounded-full text-sm font-bold"
            >
              Pay ₹{calculateTotal()} ({cart.length})
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-white hover:text-[#E6A15C] focus:outline-none"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 pt-4 border-t border-[#5C3D2E] flex flex-col space-y-3 font-medium">
            <button 
              onClick={() => { setIsAdmin(!isAdmin); setIsMobileMenuOpen(false); }} 
              className="text-left py-1 text-[#E6A15C]"
            >
              {isAdmin ? 'Exit Admin Mode' : 'Admin Panel'}
            </button>
          </div>
        )}
      </nav>

      {isAdmin && (
        <section className="bg-[#F3E5D8] p-6 max-w-4xl mx-auto my-8 rounded-2xl border border-[#E0D0C1] shadow-md">
          <h2 className="text-xl font-bold mb-4">⚙️ Admin: Add New Item to Database</h2>
          <form onSubmit={handleAddProduct} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Item Name"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              className="p-3 rounded-xl border border-gray-300"
              required
            />
            <input
              type="number"
              placeholder="Price (₹)"
              value={newItem.price}
              onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
              className="p-3 rounded-xl border border-gray-300"
              required
            />
            <select
              value={newItem.category}
              onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
              className="p-3 rounded-xl border border-gray-300"
            >
              <option value="Cookie">Cookie</option>
              <option value="Brownie">Brownie</option>
              <option value="Combo">Combo</option>
            </select>
            <input
              type="text"
              placeholder="Image URL"
              value={newItem.image}
              onChange={(e) => setNewItem({ ...newItem, image: e.target.value })}
              className="p-3 rounded-xl border border-gray-300"
              required
            />
            <textarea
              placeholder="Description"
              value={newItem.description}
              onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
              className="p-3 rounded-xl border border-gray-300 md:col-span-2"
              rows="2"
              required
            />
            <button type="submit" className="bg-[#3B2314] text-white font-bold py-3 rounded-xl md:col-span-2 hover:bg-[#5C3D2E] transition">
              Add Item to Live Database
            </button>
          </form>
        </section>
      )}

      <header className="px-4 py-12 sm:py-20 text-center bg-[#F3E5D8] border-b border-[#EFE3D8]">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-[#3B2314] leading-tight">
            Gooey Cookies & Fudgy Brownies
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#6B4E3D]">
            Baked fresh daily using premium Belgian chocolate and delivered warm.
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <h2 className="text-2xl sm:text-4xl font-bold text-center mb-8">Our Menu</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {products.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-[#EFE3D8] flex flex-col justify-between"
            >
              <div>
                <img src={item.image} alt={item.name} className="w-full h-48 sm:h-56 object-cover" />
                <div className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-bold text-[#3B2314]">{item.name}</h3>
                    <span className="text-lg font-extrabold text-[#D97706]">₹{item.price}</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">{item.description}</p>
                </div>
              </div>

              <div className="p-5 pt-0 flex gap-2">
                <button
                  onClick={() => addToCart(item)}
                  className="flex-grow bg-[#3B2314] hover:bg-[#5C3D2E] text-white py-3 rounded-xl font-semibold transition"
                >
                  Add to Cart
                </button>
                {isAdmin && (
                  <button
                    onClick={() => handleDeleteProduct(item._id)}
                    className="bg-red-600 text-white px-3 py-3 rounded-xl font-bold hover:bg-red-700 transition"
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
