function App() {
  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Project Management System</h1>
      <p>Frontend is running with Vite + React</p>
      <div style={{ marginTop: '1rem', padding: '1rem', background: '#f0f0f0', borderRadius: '8px' }}>
        <h3>Services Status</h3>
        <ul>
          <li>User Service: <a href="http://localhost:5001">localhost:5001</a></li>
          <li>Team Service: <a href="http://localhost:5002">localhost:5002</a></li>
          <li>Task Service: <a href="http://localhost:5003">localhost:5003</a></li>
        </ul>
      </div>
    </div>
  )
}

export default App
