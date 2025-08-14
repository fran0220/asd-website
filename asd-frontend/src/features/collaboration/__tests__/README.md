# Collaboration Feature Tests

This directory contains comprehensive tests for the collaboration feature module.

## Test Structure

### Unit Tests
- **`collaborationStore.test.ts`** - Tests for Zustand store state management
- **`api.test.tsx`** - Tests for React Query API hooks and mock implementations

### Component Tests
- **`OrganizationCard.test.tsx`** - Tests for individual organization card component
- **`InvitationCard.test.tsx`** - Tests for individual invitation card component

### Integration Tests
- **`CollaborationPage.test.tsx`** - End-to-end tests for the complete collaboration page

## Test Coverage

### Store Tests (`collaborationStore.test.ts`)
- ✅ Initial state verification
- ✅ Organization selection actions
- ✅ Invitation filter management
- ✅ Pending actions management
- ✅ Hover state handling
- ✅ Navigation state management
- ✅ Error handling
- ✅ Loading states
- ✅ Reset functionality
- ✅ Utility selector hooks

### API Tests (`api.test.tsx`)
- ✅ Organization listing with mock data
- ✅ Invitation listing with filters
- ✅ Accept invitation with optimistic updates
- ✅ Reject invitation with error handling
- ✅ Cancel invitation functionality
- ✅ Set active organization
- ✅ Error scenarios and retry logic
- ✅ Cache configuration and invalidation
- ✅ Optimistic updates and rollback

### Component Tests

#### OrganizationCard (`OrganizationCard.test.tsx`)
- ✅ Rendering organization information
- ✅ Role badge display with correct colors
- ✅ Click and hover event handling
- ✅ Active and hover state styling
- ✅ Avatar rendering
- ✅ Text truncation for long names
- ✅ Metadata display
- ✅ Date formatting
- ✅ Accessibility features
- ✅ Keyboard navigation

#### InvitationCard (`InvitationCard.test.tsx`)
- ✅ Information display for received/sent invitations
- ✅ Status and role badge rendering
- ✅ Expiration handling and display
- ✅ Action button visibility logic
- ✅ Button interactions and callbacks
- ✅ Loading state handling
- ✅ Date formatting in Chinese locale
- ✅ Status messages for different states
- ✅ Accessibility compliance

### Integration Tests (`CollaborationPage.test.tsx`)
- ✅ Page header and navigation rendering
- ✅ Organization and invitation sections
- ✅ Loading states for both sections
- ✅ Error handling and display
- ✅ Organization navigation with mutations
- ✅ Invitation actions (accept/reject/cancel)
- ✅ Data separation (received vs sent invitations)
- ✅ Empty states handling
- ✅ Create organization placeholder

## Test Utilities

### Setup (`setup.ts`)
- Mock implementations for browser APIs
- Global test configuration
- Console warning suppression
- Timeout settings

## Running Tests

```bash
# Run all collaboration tests
npm test src/features/collaboration

# Run with coverage
npm test src/features/collaboration --coverage

# Run specific test file
npm test collaborationStore.test.ts

# Run in watch mode
npm test src/features/collaboration --watch
```

## Mock Data

The tests use realistic mock data that simulates:
- 3 sample organizations with different roles (owner, admin, member)
- 3 sample invitations with different statuses and expiration dates
- Proper Better Auth Organization data structure
- Chinese localized content and dates

## Test Patterns

### 1. Store Testing
```typescript
const { result } = renderHook(() => useCollaborationStore());

act(() => {
  result.current.setSelectedOrganization('org-1');
});

expect(result.current.selectedOrganizationId).toBe('org-1');
```

### 2. API Testing
```typescript
const wrapper = createWrapper();
const { result } = renderHook(() => useListOrganizations(), { wrapper });

await waitFor(() => {
  expect(result.current.isLoading).toBe(false);
});

expect(result.current.data).toBeDefined();
```

### 3. Component Testing
```typescript
render(
  <TestWrapper>
    <OrganizationCard
      organization={mockOrganization}
      onNavigate={mockOnNavigate}
    />
  </TestWrapper>
);

expect(screen.getByText('知行启赋教育中心')).toBeInTheDocument();
```

### 4. Integration Testing
```typescript
render(
  <TestWrapper>
    <CollaborationPage />
  </TestWrapper>
);

const orgCard = screen.getByText('知行启赋教育中心');
fireEvent.click(orgCard);

await waitFor(() => {
  expect(mockSetActiveOrganizationMutation.mutateAsync).toHaveBeenCalled();
});
```

## Coverage Goals

- **Unit Tests**: 100% coverage for store and API functions
- **Component Tests**: 95%+ coverage for UI components
- **Integration Tests**: 90%+ coverage for page-level functionality

## Maintenance

- Update tests when API contracts change
- Add new test cases for new features
- Maintain mock data consistency with real API responses
- Review and update accessibility tests regularly