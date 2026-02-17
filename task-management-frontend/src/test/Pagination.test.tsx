import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import Pagination from '../components/Pagination';

describe('Pagination', () => {
  it('renders nothing when totalPages is 1', () => {
    const { container } = render(
      <Pagination currentPage={0} totalPages={1} onPageChange={vi.fn()} />
    );
    expect(container.innerHTML).toBe('');
  });

  it('renders page buttons for multiple pages', () => {
    render(<Pagination currentPage={0} totalPages={5} onPageChange={vi.fn()} />);
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('highlights the current page', () => {
    render(<Pagination currentPage={2} totalPages={5} onPageChange={vi.fn()} />);
    const currentPageBtn = screen.getByText('3');
    expect(currentPageBtn).toHaveAttribute('aria-current', 'page');
  });

  it('calls onPageChange when a page button is clicked', async () => {
    const onPageChange = vi.fn();
    const user = userEvent.setup();
    render(<Pagination currentPage={0} totalPages={5} onPageChange={onPageChange} />);

    await user.click(screen.getByText('3'));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('disables previous buttons on first page', () => {
    render(<Pagination currentPage={0} totalPages={5} onPageChange={vi.fn()} />);
    const firstBtn = screen.getByLabelText('First page');
    const prevBtn = screen.getByLabelText('Previous page');
    expect(firstBtn).toBeDisabled();
    expect(prevBtn).toBeDisabled();
  });

  it('disables next buttons on last page', () => {
    render(<Pagination currentPage={4} totalPages={5} onPageChange={vi.fn()} />);
    const lastBtn = screen.getByLabelText('Last page');
    const nextBtn = screen.getByLabelText('Next page');
    expect(lastBtn).toBeDisabled();
    expect(nextBtn).toBeDisabled();
  });
});
