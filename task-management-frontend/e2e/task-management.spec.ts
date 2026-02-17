import { test, expect } from '@playwright/test';

test.describe('Task Management E2E', () => {
  test('should display the task list page', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('h1')).toContainText('Task Manager');
    await expect(page.getByText('+ New Task')).toBeVisible();
    await expect(page.getByPlaceholder('Search by title...')).toBeVisible();
  });

  test('should navigate to create task form and validate', async ({ page }) => {
    await page.goto('/');

    await page.getByText('+ New Task').click();
    await expect(page.locator('h1')).toContainText('Create New Task');

    // Submit empty form
    await page.getByRole('button', { name: /create task/i }).click();
    await expect(page.getByText('Title is required')).toBeVisible();

    // Fill form and submit
    await page.getByLabel(/title/i).fill('E2E Test Task');
    await page.getByLabel(/description/i).fill('Created by Playwright E2E test');
    await page.getByRole('button', { name: /create task/i }).click();

    // Should redirect back to list
    await expect(page.locator('h1')).toContainText('Task Manager');
    await expect(page.getByText('E2E Test Task')).toBeVisible();
  });

  test('full CRUD flow: create, view, edit, toggle, delete', async ({ page }) => {
    // Create a task
    await page.goto('/tasks/new');
    await page.getByLabel(/title/i).fill('CRUD Flow Task');
    await page.getByLabel(/description/i).fill('Testing full CRUD');
    await page.getByRole('button', { name: /create task/i }).click();

    // Verify on list
    await expect(page.locator('h1')).toContainText('Task Manager');
    await expect(page.getByText('CRUD Flow Task')).toBeVisible();

    // View detail
    await page.getByText('CRUD Flow Task').click();
    await expect(page.locator('h1')).toContainText('CRUD Flow Task');
    await expect(page.getByText('Testing full CRUD')).toBeVisible();
    await expect(page.getByText('Pending')).toBeVisible();

    // Toggle completion
    await page.getByRole('button', { name: /mark complete/i }).click();
    await expect(page.getByText('Completed')).toBeVisible();

    // Edit
    await page.getByText('Edit').click();
    await expect(page.locator('h1')).toContainText('Edit Task');
    await page.getByLabel(/title/i).fill('CRUD Flow Task - Updated');
    await page.getByRole('button', { name: /update task/i }).click();

    // Verify update on list
    await expect(page.getByText('CRUD Flow Task - Updated')).toBeVisible();

    // Delete
    await page.getByText('CRUD Flow Task - Updated').click();
    await page.getByRole('button', { name: /delete/i }).click();
    await page.getByRole('button', { name: /delete/i }).last().click();

    // Verify deleted
    await expect(page.locator('h1')).toContainText('Task Manager');
    await expect(page.getByText('CRUD Flow Task - Updated')).not.toBeVisible();
  });
});
