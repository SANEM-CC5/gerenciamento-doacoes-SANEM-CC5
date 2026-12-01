import { useState, useCallback, useRef } from 'react';

const buildFriendlyApiMessage = (error) => {
  if (!error) {
    return 'Erro desconhecido. Tente novamente.';
  }

  if (error.response) {
    const { message, errors, error: errorTitle } = error.response;

    if (message) {
      return message;
    }

    if (errors && Object.values(errors).length > 0) {
      return Object.values(errors).join('; ');
    }

    if (errorTitle) {
      return errorTitle;
    }
  }

  if (error.message) {
    return error.message;
  }

  return 'Erro desconhecido. Tente novamente.';
};

// Hook personalizado para gerenciar estado da API
export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (apiCall) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await apiCall();
      return result;
    } catch (err) {
      const errorMessage = buildFriendlyApiMessage(err);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    loading,
    error,
    execute,
    clearError,
  };
};

// Hook específico para listas de dados
export const useApiList = (apiCall) => {
  const [data, setData] = useState([]);
  const { loading, error, execute, clearError } = useApi();

  const loadData = useCallback(async (filters = {}) => {
    try {
      const result = await execute(() => apiCall(filters));
      setData(result || []);
      return result;
    } catch (err) {
      setData([]);
      throw err;
    }
  }, [apiCall, execute]);

  const addItem = useCallback((newItem) => {
    setData(prev => [...prev, newItem]);
  }, []);

  const updateItem = useCallback((id, updatedItem) => {
    setData(prev => prev.map(item => 
      item.id === id ? { ...item, ...updatedItem } : item
    ));
  }, []);

  const removeItem = useCallback((id) => {
    setData(prev => prev.filter(item => item.id !== id));
  }, []);

  return {
    data,
    loading,
    error,
    loadData,
    addItem,
    updateItem,
    removeItem,
    clearError,
  };
};

export const usePaginatedApiList = (apiCall, initialPageSize = 10) => {
  const [data, setData] = useState([]);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const filtersRef = useRef({});

  const loadData = useCallback(async (filters, requestedPage = page, requestedPageSize = pageSize) => {
    const activeFilters = filters === undefined ? filtersRef.current : filters;
    const safePageSize = Math.max(1, Number(requestedPageSize) || initialPageSize);
    let safePage = Math.max(0, Number(requestedPage) || 0);

    filtersRef.current = activeFilters;
    setLoading(true);
    setError(null);

    try {
      let result = await apiCall(activeFilters, { page: safePage, size: safePageSize });

      if (
        !result ||
        !Array.isArray(result.content) ||
        !Number.isInteger(result.totalPages) ||
        !Number.isInteger(result.totalElements)
      ) {
        throw new Error('A API retornou uma resposta de paginação inválida.');
      }

      const lastPage = Math.max(0, result.totalPages - 1);
      if (safePage > lastPage) {
        safePage = lastPage;
        result = await apiCall(activeFilters, { page: safePage, size: safePageSize });

        if (
          !result ||
          !Array.isArray(result.content) ||
          !Number.isInteger(result.totalPages) ||
          !Number.isInteger(result.totalElements)
        ) {
          throw new Error('A API retornou uma resposta de paginação inválida.');
        }
      }

      setData(result.content);
      setPage(safePage);
      setPageSize(safePageSize);
      setTotalPages(result.totalPages);
      setTotalElements(result.totalElements);
      return result;
    } catch (err) {
      setData([]);
      setTotalPages(0);
      setTotalElements(0);
      setError(buildFriendlyApiMessage(err));
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiCall, initialPageSize, page, pageSize]);

  const goToPage = useCallback(
    (nextPage) => loadData(undefined, nextPage, pageSize),
    [loadData, pageSize]
  );

  const changePageSize = useCallback(
    (nextPageSize) => loadData(undefined, 0, nextPageSize),
    [loadData]
  );

  return {
    data,
    page,
    pageSize,
    totalPages,
    totalElements,
    loading,
    error,
    loadData,
    goToPage,
    changePageSize,
  };
};
