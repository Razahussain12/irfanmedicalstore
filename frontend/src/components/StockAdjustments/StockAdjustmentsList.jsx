import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  InputAdornment,
  IconButton,
  Tooltip,
  Chip,
  Button,
  Grid,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterListIcon,
  Add as AddIcon,
  BrokenImage as DamageIcon,
  Person as PersonIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format } from 'date-fns';
import {
  fetchStockAdjustments,
  deleteStockAdjustment,
} from '../../store/slices/stockAdjustmentSlice';
import { showSnackbar } from '../../store/slices/notificationSlice';
import StockAdjustmentForm from './StockAdjustmentForm';

const StockAdjustmentsList = () => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const { adjustments, loading, error, total } = useSelector(
    (state) => state.stockAdjustments
  );

  const stats = {
    total: total || 0,
    damage: adjustments?.filter((adj) => adj.adjustmentType === 'damage').length || 0,
    employee: adjustments?.filter((adj) => adj.adjustmentType === 'employee').length || 0,
    totalValue: adjustments?.reduce((sum, adj) => sum + (adj.totalValue || 0), 0) || 0,
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    adjustmentType: '',
    startDate: null,
    endDate: null,
  });
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [formOpen, setFormOpen] = useState(false);

  const fetchAdjustments = useCallback(() => {
    const params = {
      page: page + 1,
      limit: rowsPerPage,
      search: searchTerm,
      ...(filters.adjustmentType && { adjustmentType: filters.adjustmentType }),
      ...(filters.startDate && {
        startDate: format(filters.startDate, 'yyyy-MM-dd'),
      }),
      ...(filters.endDate && {
        endDate: format(filters.endDate, 'yyyy-MM-dd'),
      }),
    };

    dispatch(fetchStockAdjustments(params));
  }, [dispatch, page, rowsPerPage, searchTerm, filters]);

  useEffect(() => {
    fetchAdjustments();
  }, [fetchAdjustments]);

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
    setPage(0);
  };

  const clearFilters = () => {
    setFilters({
      adjustmentType: '',
      startDate: null,
      endDate: null,
    });
    setSearchTerm('');
    setPage(0);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this stock adjustment?')) {
      try {
        await dispatch(deleteStockAdjustment(id)).unwrap();
        dispatch(
          showSnackbar({
            message: 'Stock adjustment deleted successfully',
            variant: 'success',
          })
        );
        fetchAdjustments();
      } catch (err) {
        dispatch(
          showSnackbar({
            message: err.message || 'Failed to delete stock adjustment',
            variant: 'error',
          })
        );
      }
    }
  };

  const handleFormSuccess = () => {
    setFormOpen(false);
    fetchAdjustments();
  };

  const getAdjustmentTypeColor = (type) => {
    return type === 'damage' ? 'error' : 'info';
  };

  const getAdjustmentTypeIcon = (type) => {
    return type === 'damage' ? (
      <DamageIcon fontSize="small" />
    ) : (
      <PersonIcon fontSize="small" />
    );
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-PK', {
      style: 'currency',
      currency: 'PKR',
      minimumFractionDigits: 2,
    })
      .format(amount)
      .replace('PKR', 'PKR ');
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box
        sx={{
          mb: 3,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography variant="h4" component="h1" fontWeight="bold">
          Stock Adjustments
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setFormOpen(true)}
        >
          New Adjustment
        </Button>
      </Box>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <DamageIcon color="error" sx={{ fontSize: 40 }} />
                <Box>
                  <Typography variant="h6" color="error">
                    {stats.damage}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Damaged Items
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <PersonIcon color="info" sx={{ fontSize: 40 }} />
                <Box>
                  <Typography variant="h6" color="info.main">
                    {stats.employee}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Employee Given
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    bgcolor: 'primary.light',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'primary.contrastText',
                  }}
                >
                  <Typography variant="h6" fontWeight="bold">
                    {stats.total}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="h6" color="primary.main">
                    Total Adjustments
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    All Records
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    bgcolor: 'success.light',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'success.contrastText',
                  }}
                >
                  <Typography variant="body1" fontWeight="bold">
                    ₨
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="h6" color="success.main">
                    {formatCurrency(stats.totalValue)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Value
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ width: '100%', mb: 2, overflow: 'hidden' }}>
        <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                placeholder="Search by medicine name, reason, employee name..."
                variant="outlined"
                size="small"
                value={searchTerm}
                onChange={handleSearchChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Button
                variant="outlined"
                startIcon={<FilterListIcon />}
                onClick={() => setShowFilters(!showFilters)}
                fullWidth={isMobile}
              >
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </Button>
            </Grid>
          </Grid>
        </Box>

        {showFilters && (
          <Box
            sx={{
              p: 2,
              borderBottom: '1px solid',
              borderColor: 'divider',
              bgcolor: 'action.hover',
            }}
          >
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Adjustment Type</InputLabel>
                  <Select
                    value={filters.adjustmentType}
                    onChange={(e) =>
                      handleFilterChange('adjustmentType', e.target.value)
                    }
                    label="Adjustment Type"
                  >
                    <MenuItem value="">All Types</MenuItem>
                    <MenuItem value="damage">Damaged</MenuItem>
                    <MenuItem value="employee">Employee Given</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="Start Date"
                    value={filters.startDate}
                    onChange={(date) => handleFilterChange('startDate', date)}
                    enableAccessibleFieldDOMStructure={false}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: 'small',
                      },
                    }}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="End Date"
                    value={filters.endDate}
                    onChange={(date) => handleFilterChange('endDate', date)}
                    enableAccessibleFieldDOMStructure={false}
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        size: 'small',
                      },
                    }}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Button
                  onClick={clearFilters}
                  color="error"
                  fullWidth
                  size="large"
                  sx={{ height: '40px' }}
                >
                  Clear Filters
                </Button>
              </Grid>
            </Grid>
          </Box>
        )}

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                <TableCell>
                  <strong>Date</strong>
                </TableCell>
                <TableCell>
                  <strong>Medicine</strong>
                </TableCell>
                <TableCell>
                  <strong>Type</strong>
                </TableCell>
                <TableCell align="right">
                  <strong>Quantity</strong>
                </TableCell>
                <TableCell align="right">
                  <strong>Value</strong>
                </TableCell>
                <TableCell>
                  <strong>Reason</strong>
                </TableCell>
                <TableCell>
                  <strong>Adjusted By</strong>
                </TableCell>
                <TableCell align="center">
                  <strong>Actions</strong>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading && adjustments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                    <CircularProgress size={24} />
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mt: 1 }}
                    >
                      Loading adjustments...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                    <Alert severity="error">{error}</Alert>
                  </TableCell>
                </TableRow>
              ) : adjustments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                    <Typography
                      variant="body1"
                      color="text.secondary"
                      gutterBottom
                    >
                      No stock adjustments found
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Create your first stock adjustment to get started
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                adjustments.map((adjustment) => (
                  <TableRow key={adjustment._id} hover>
                    <TableCell>
                      <Typography variant="body2">
                        {format(new Date(adjustment.createdAt), 'dd MMM yyyy')}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {format(new Date(adjustment.createdAt), 'hh:mm a')}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {adjustment.medicine?.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {adjustment.medicine?.category}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getAdjustmentTypeIcon(adjustment.adjustmentType)}
                        label={
                          adjustment.adjustmentType === 'damage'
                            ? 'Damaged'
                            : 'Employee'
                        }
                        color={getAdjustmentTypeColor(adjustment.adjustmentType)}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2">
                        {adjustment.quantity} {adjustment.unit}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="medium">
                        {formatCurrency(adjustment.totalValue)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ maxWidth: 200 }}>
                        {adjustment.reason}
                      </Typography>
                      {adjustment.employeeName && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          display="block"
                        >
                          Employee: {adjustment.employeeName}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {adjustment.adjustedByName}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(adjustment._id)}
                          color="error"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[10, 25, 50]}
          component="div"
          count={total}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>

      <StockAdjustmentForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSuccess={handleFormSuccess}
      />
    </Box>
  );
};

export default StockAdjustmentsList;
