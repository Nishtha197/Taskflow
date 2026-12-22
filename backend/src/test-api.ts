import { createApp } from './app.js';
import { connectDB, closeDB } from './config/db.js';
import { Server } from 'http';

interface TestResult {
  name: string;
  passed: boolean;
  details?: string;
}

const results: TestResult[] = [];

function assert(condition: boolean, name: string, details?: string) {
  if (condition) {
    console.log(`  ✅ PASS: ${name}`);
    results.push({ name, passed: true });
  } else {
    console.error(`  ❌ FAIL: ${name} ${details ? `(${details})` : ''}`);
    results.push({ name, passed: false, details });
  }
}

async function runTests() {
  console.log('====================================================');
  console.log('🧪 Starting TaskFlow Comprehensive Backend Test Suite');
  console.log('====================================================\n');

  await connectDB();
  const app = createApp();

  const PORT = 5055;
  const server: Server = app.listen(PORT);
  const BASE_URL = `http://127.0.0.1:${PORT}/api`;

  try {
    // 1. Health check
    console.log('👉 [1/8] Testing Health Check Endpoint...');
    const healthRes = await fetch(`${BASE_URL}/health`);
    const healthData: any = await healthRes.json();
    assert(healthRes.status === 200 && healthData.status === 'healthy', 'GET /api/health returns 200 healthy');

    // 2. User 1 Registration
    console.log('\n👉 [2/8] Testing User Registration...');
    const user1Email = `tester_${Date.now()}@taskflow.dev`;
    const regRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Sarah Connor',
        email: user1Email,
        password: 'password123',
      }),
    });
    const regData: any = await regRes.json();
    assert(regRes.status === 201 && regData.success && !!regData.token, 'POST /api/auth/register creates user and returns JWT');
    const user1Token = regData.token;

    // Test duplicate registration
    const dupRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Sarah Connor',
        email: user1Email,
        password: 'password123',
      }),
    });
    assert(dupRes.status === 400, 'POST /api/auth/register rejects duplicate email');

    // 3. User Login
    console.log('\n👉 [3/8] Testing User Login...');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: user1Email,
        password: 'password123',
      }),
    });
    const loginData: any = await loginRes.json();
    assert(loginRes.status === 200 && loginData.success && !!loginData.token, 'POST /api/auth/login validates credentials and returns JWT');

    // Test invalid password
    const badLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: user1Email,
        password: 'wrongpassword',
      }),
    });
    assert(badLoginRes.status === 401, 'POST /api/auth/login rejects wrong password with 401');

    // Test /me endpoint
    const meRes = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    const meData: any = await meRes.json();
    assert(meRes.status === 200 && meData.user.email === user1Email, 'GET /api/auth/me returns authenticated user');

    // 4. Task Creation
    console.log('\n👉 [4/8] Testing Task Creation...');
    const task1Res = await fetch(`${BASE_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user1Token}`,
      },
      body: JSON.stringify({
        title: 'Design high-converting landing page',
        description: 'Complete UI mockups and review with team',
        category: 'Design',
        priority: 'high',
        status: 'in_progress',
        dueDate: new Date(Date.now() + 86400000 * 2).toISOString(),
      }),
    });
    const task1Data: any = await task1Res.json();
    assert(task1Res.status === 201 && task1Data.task.title === 'Design high-converting landing page', 'POST /api/tasks creates task successfully');
    const task1Id = task1Data.task._id;

    // Create a completed task
    await fetch(`${BASE_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user1Token}`,
      },
      body: JSON.stringify({
        title: 'Setup MongoDB database schema',
        category: 'Development',
        priority: 'medium',
        status: 'completed',
        dueDate: new Date().toISOString(),
      }),
    });

    // 5. Task Querying, Filtering, and Sorting
    console.log('\n👉 [5/8] Testing Task Querying and Filtering...');
    const allTasksRes = await fetch(`${BASE_URL}/tasks`, {
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    const allTasksData: any = await allTasksRes.json();
    assert(allTasksRes.status === 200 && allTasksData.tasks.length === 2, 'GET /api/tasks retrieves all user tasks');

    // Filter by status=completed
    const completedTasksRes = await fetch(`${BASE_URL}/tasks?status=completed`, {
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    const completedTasksData: any = await completedTasksRes.json();
    assert(completedTasksData.tasks.length === 1 && completedTasksData.tasks[0].status === 'completed', 'GET /api/tasks?status=completed filters correctly');

    // Search by keyword
    const searchRes = await fetch(`${BASE_URL}/tasks?search=landing`, {
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    const searchData: any = await searchRes.json();
    assert(searchData.tasks.length === 1 && searchData.tasks[0].title.includes('landing'), 'GET /api/tasks?search=landing searches title correctly');

    // 6. Task Update
    console.log('\n👉 [6/8] Testing Task Updates...');
    const updateRes = await fetch(`${BASE_URL}/tasks/${task1Id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user1Token}`,
      },
      body: JSON.stringify({
        status: 'completed',
        priority: 'medium',
      }),
    });
    const updateData: any = await updateRes.json();
    assert(updateRes.status === 200 && updateData.task.status === 'completed', 'PUT /api/tasks/:id updates status');

    // 7. Multi-Tenant Authorization Security
    console.log('\n👉 [7/8] Testing Strict Multi-Tenant Security...');
    const user2Email = `hacker_${Date.now()}@taskflow.dev`;
    const reg2Res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Eve Intruder',
        email: user2Email,
        password: 'password123',
      }),
    });
    const reg2Data: any = await reg2Res.json();
    const user2Token = reg2Data.token;

    // User 2 attempts to get User 1's task
    const forbiddenGetRes = await fetch(`${BASE_URL}/tasks/${task1Id}`, {
      headers: { Authorization: `Bearer ${user2Token}` },
    });
    assert(forbiddenGetRes.status === 404, 'User 2 CANNOT read User 1 task (Tenant Isolation 404)');

    // User 2 attempts to delete User 1's task
    const forbiddenDelRes = await fetch(`${BASE_URL}/tasks/${task1Id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${user2Token}` },
    });
    assert(forbiddenDelRes.status === 404, 'User 2 CANNOT delete User 1 task (Tenant Isolation 404)');

    // 8. Stats Calculation & Profile Management
    console.log('\n👉 [8/8] Testing Dashboard Stats and Profile...');
    const statsRes = await fetch(`${BASE_URL}/tasks/stats/summary`, {
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    const statsData: any = await statsRes.json();
    assert(
      statsRes.status === 200 &&
      statsData.stats.total === 2 &&
      statsData.stats.completed === 2 &&
      statsData.stats.completionPercentage === 100,
      'GET /api/tasks/stats/summary accurately calculates real DB metrics'
    );

    // Profile update
    const profileUpdateRes = await fetch(`${BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user1Token}`,
      },
      body: JSON.stringify({ name: 'Sarah Connor Updated' }),
    });
    const profileUpdateData: any = await profileUpdateRes.json();
    assert(profileUpdateRes.status === 200 && profileUpdateData.user.name === 'Sarah Connor Updated', 'PUT /api/users/profile updates user name');

    // Change password
    const pwdRes = await fetch(`${BASE_URL}/users/change-password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user1Token}`,
      },
      body: JSON.stringify({
        currentPassword: 'password123',
        newPassword: 'newsecurepassword456',
      }),
    });
    assert(pwdRes.status === 200, 'PUT /api/users/change-password successfully updates password');

    // Task deletion by owner
    const delRes = await fetch(`${BASE_URL}/tasks/${task1Id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${user1Token}` },
    });
    assert(delRes.status === 200, 'DELETE /api/tasks/:id deletes task for owner');

  } catch (err: any) {
    console.error('Test suite error:', err);
    assert(false, 'Test suite execution', err.message);
  } finally {
    server.close();
    await closeDB();
  }

  console.log('\n====================================================');
  const passed = results.filter((r) => r.passed).length;
  const total = results.length;
  console.log(`📊 Test Results: ${passed}/${total} passed`);
  console.log('====================================================');

  if (passed !== total) {
    process.exit(1);
  }
}

runTests();
