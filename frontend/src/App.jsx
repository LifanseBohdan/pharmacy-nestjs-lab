import { useCallback, useEffect, useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

function App() {
  const [categories, setCategories] = useState([]);
  const [medicines, setMedicines] = useState([]);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [inStock, setInStock] = useState(false);
  const [requiresPrescription, setRequiresPrescription] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const res = await fetch(`${API_BASE_URL}/categories`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = await res.json();
        setCategories(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Не вдалося завантажити категорії з API. Перевірте, чи запущено сервер.');
        }
      }
    }

    loadCategories();
    return () => controller.abort();
  }, []);

  const loadMedicines = useCallback(async (signal) => {
    setLoading(true);
    setError('');

    const params = new URLSearchParams();
    if (debouncedSearch) {
      params.set('search', debouncedSearch);
    }
    if (categoryId) {
      params.set('categoryId', categoryId);
    }
    if (inStock) {
      params.set('inStock', 'true');
    }
    if (requiresPrescription) {
      params.set('requiresPrescription', requiresPrescription);
    }

    const queryString = params.toString();
    const url = `${API_BASE_URL}/medicines${queryString ? `?${queryString}` : ''}`;

    try {
      const res = await fetch(url, { signal });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      setMedicines(data);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError('Не вдалося підключитися до API (http://localhost:3000/api). Перевірте, чи запущено бекенд.');
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, [debouncedSearch, categoryId, inStock, requiresPrescription]);

  useEffect(() => {
    const controller = new AbortController();
    loadMedicines(controller.signal);
    return () => controller.abort();
  }, [loadMedicines]);

  const handleResetFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setCategoryId('');
    setInStock(false);
    setRequiresPrescription('');
  };

  const hasActiveFilters =
    Boolean(search) || Boolean(categoryId) || inStock || Boolean(requiresPrescription);

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>Каталог аптеки</h1>
          <p className="subtitle">Пошук та фільтрація препаратів за категоріями, наявністю та рецептурністю</p>
        </div>
      </header>

      <section className="filters-card" aria-label="Фільтри каталогу">
        <div className="filters-grid">
          <div className="field">
            <label htmlFor="search-input">Пошук</label>
            <input
              id="search-input"
              type="text"
              placeholder="Назва або виробник..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="category-select">Категорія</label>
            <select
              id="category-select"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Усі категорії</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="prescription-select">Рецептурність</label>
            <select
              id="prescription-select"
              value={requiresPrescription}
              onChange={(e) => setRequiresPrescription(e.target.value)}
            >
              <option value="">Усі</option>
              <option value="true">За рецептом</option>
              <option value="false">Без рецепта</option>
            </select>
          </div>

          <div className="field checkbox-field">
            <label className="checkbox-label" htmlFor="in-stock-checkbox">
              <input
                id="in-stock-checkbox"
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
              />
              <span>Тільки в наявності</span>
            </label>
          </div>

          <div className="field actions-field">
            <button
              type="button"
              className="btn-reset"
              onClick={handleResetFilters}
              disabled={!hasActiveFilters}
            >
              Скинути фільтри
            </button>
          </div>
        </div>
      </section>

      <main className="content-card">
        {loading && <div className="state-box">Loading... Завантаження препаратів</div>}

        {!loading && error && (
          <div className="state-box error-box" role="alert">
            <p>{error}</p>
            <button type="button" className="btn-retry" onClick={() => loadMedicines()}>
              Спробувати ще раз
            </button>
          </div>
        )}

        {!loading && !error && medicines.length === 0 && (
          <div className="state-box empty-box">Нічого не знайдено</div>
        )}

        {!loading && !error && medicines.length > 0 && (
          <div className="table-wrapper">
            <table className="medicines-table">
              <thead>
                <tr>
                  <th>Назва</th>
                  <th>Категорія</th>
                  <th>Виробник</th>
                  <th className="num">Ціна</th>
                  <th className="num">Залишок</th>
                  <th>Відпуск</th>
                </tr>
              </thead>
              <tbody>
                {medicines.map((item) => {
                  const isRx = Boolean(item.requiresPrescription);
                  const outOfStock = item.stockQuantity <= 0;
                  return (
                    <tr key={item.id}>
                      <td className="med-name">{item.name}</td>
                      <td>{item.category?.name ?? '—'}</td>
                      <td>{item.manufacturer}</td>
                      <td className="num">{Number(item.price).toFixed(2)} грн</td>
                      <td className={`num ${outOfStock ? 'out-of-stock' : ''}`}>
                        {item.stockQuantity} шт.
                      </td>
                      <td>
                        <span className={`badge ${isRx ? 'badge-rx' : 'badge-otc'}`}>
                          {isRx ? 'За рецептом' : 'Без рецепта'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
