import { render, screen } from '@testing-library/react';
import App from './App';

test('affiche "BookMyMeetingRoom"', () => {
  render(<App />);
  expect(screen.getByText(/BookMyMeetingRoom/i)).toBeInTheDocument();
});
