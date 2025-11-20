import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve([]), 
    })
  );
});

afterEach(() => {
  jest.clearAllMocks();
});

test('affiche "BookMyMeetingRoom"', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );

  expect(screen.getByText(/BookMyMeetingRoom/i)).toBeInTheDocument();
});
