// Mock auth function for now to get the app running
export async function getCurrentUser() {
  // Return a mock user or null for now
  // This should be replaced with actual NextAuth implementation
  return {
    id: "mock-user-id",
    name: "Test User",
    email: "test@example.com",
  };
}
