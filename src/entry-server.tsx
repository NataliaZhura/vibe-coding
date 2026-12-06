import { renderToString } from 'react-dom/server';
import App from './App';
export { legalDocuments } from './legal';

export function render() {
  return renderToString(<App />);
}
