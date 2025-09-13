import React, { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  TablePagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Stack,
} from '@mui/material';
import {
  Add,
  Edit,
  Search,
  FilterList,
  Warning,
  Error,
  Inventory,
  Clear,
  Sort,
  ViewList,
  ViewModule,
  GetApp,
  BrokenImage as DamageIcon,
} from '@mui/icons-material';
import { fetchMedicines } from '../../store/slices/medicineSlice';
import AddMedicineDialog from './AddMedicineDialog';
import EditMedicineDialog from './EditMedicineDialog';
import StockUpdateDialog from './StockUpdateDialog';
import StockAdjustmentForm from '../StockAdjustments/StockAdjustmentForm';

// Utility for correct stock display per type
function getStockDisplay(medicine) {
  const { packing, stock } = medicine;
  if (!packing?.hierarchy) return '';
  // Syrup: Only show Boxes and Bottles, total = Bottles
  if (medicine.medicineType === 'Syrup') {
    const boxes = stock?.Box || 0;
    const bottles = stock?.Bottle || 0;
    return `${boxes} Boxes, ${bottles} Bottles (Total: ${bottles})`;
  }
  // 2-level types
  if (
    ['Cream', 'Drip', 'Drops', 'Injection'].includes(medicine.medicineType)
  ) {
    const [upper, lower] = packing.hierarchy;
    const boxes = stock?.[upper] || 0;
    const lowerVal = stock?.[lower] || 0;
    return `${boxes} ${upper}s, ${lowerVal} ${lower}s (Total: ${lowerVal})`;
  }
  // Tablets/Capsules: Show all levels, total = base unit
  if (
    ['Tablet', 'Capsule'].includes(medicine.medicineType)
  ) {
    const boxes = stock?.Box || 0;
    const strips = stock?.Strip || 0;
    const baseUnit = packing.baseUnit;
    const baseVal = stock?.[baseUnit] || 0;
    return `${boxes} Boxs, ${strips} Strips, ${baseVal} ${baseUnit}s (Total: ${baseVal})`;
  }
  // Default fallback
  // If there is only one level, show that
  if (packing.hierarchy.length === 1) {
    const val = stock?.[packing.hierarchy[0]] || 0;
    return `${val} ${packing.hierarchy[0]}s (Total: ${val})`;
  }
  // Otherwise, just show all levels
  return packing.hierarchy.map((unit) => {
    const val = stock?.[unit] || 0;
    return `${val} ${unit}${val !== 1 ? 's' : ''}`;
  }).join(', ');
}

const formatPacking = (packing, category) => {
  if (packing?.hierarchy && packing.conversionFactors) {
    return packing.hierarchy
      .map((level, idx) =>
        idx === packing.hierarchy.length - 1
          ? level
          : `1 ${level} = ${packing.conversionFactors[level] || 1} ${packing.hierarchy[idx + 1]}`
      )
      .join(' × ');
  }
  return '';
};

const InventoryList = () => {
  const dispatch = useDispatch();
  const { medicines = [], totalPages = 1, total = 0, loading, error } = useSelector((state) => state.medicines);
  const { user } = useSelector((state) => state.auth);

  // Pagination and filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [viewMode, setViewMode] = useState('grid');
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [stockRange, setStockRange] = useState([0, 10000]);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [stockDialogOpen, setStockDialogOpen] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [stockAdjustmentOpen, setStockAdjustmentOpen] = useState(false);

  const categories = [
    'Tablet',
    'Capsule',
    'Syrup',
    'Injection',
    'Cream',
    'Drops',
    'Drip',
    'Other',
  ];
  const sortOptions = [
    { value: 'name', label: 'Name' },
    { value: 'category', label: 'Category' },
    { value: 'manufacturer', label: 'Manufacturer' },
    { value: 'sellingPrice', label: 'Price' },
    { value: 'stock.totalTablets', label: 'Stock' },
    { value: 'expiryDate', label: 'Expiry Date' },
  ];

  const fetchMedicinesList = useCallback(() => {
    const params = {
      page,
      limit: rowsPerPage,
      search: searchTerm,
      category: categoryFilter,
      expired: statusFilter === 'expired' ? 'true' : undefined,
      lowStock: statusFilter === 'lowStock' ? 'true' : undefined,
      sortBy,
      sortOrder,
      minPrice: priceRange[0],
      maxPrice: priceRange[1],
      minStock: stockRange[0],
      maxStock: stockRange[1],
    };
    dispatch(fetchMedicines(params));
  }, [
    dispatch,
    page,
    rowsPerPage,
    searchTerm,
    categoryFilter,
    statusFilter,
    sortBy,
    sortOrder,
    priceRange,
    stockRange,
  ]);

  useEffect(() => {
    fetchMedicinesList();
  }, [fetchMedicinesList]);

  const handleSearch = () => {
    setPage(1);
    fetchMedicinesList();
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setCategoryFilter('');
    setStatusFilter('');
    setSortBy('name');
    setSortOrder('asc');
    setPriceRange([0, 1000]);
    setStockRange([0, 10000]);
    setPage(1);
    setRowsPerPage(5);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage + 1);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(1);
  };

  const exportToCSV = () => {
    const csvData = medicines
      .filter(medicine => medicine)
      .map(medicine => {
        const stockDisplay = getStockDisplay(medicine);

        return {
          'Name': medicine.name,
          'Type': medicine.medicineType,
          'Manufacturer': medicine.manufacturer,
          'Batch Number': medicine.batchNumber,
          'Expiry Date': medicine.expiryDate ? new Date(medicine.expiryDate).toLocaleDateString() : '',
          'Stock': stockDisplay,
          'Total Base Stock': medicine.totalBaseStock,
          'Min Stock Level': medicine.minStockLevel,
          'Purchase Price': medicine.purchasePrice,
          'Selling Price': medicine.sellingPrice,
          'Status': getStockStatus(medicine).label,
        };
      });

    if (csvData.length === 0) return;

    const csvHeaders = Object.keys(csvData[0]).join(',');
    const csvRows = csvData.map(row => Object.values(row).join(',')).join('\n');
    const csvContent = `data:text/csv;charset=utf-8,${csvHeaders}\n${csvRows}`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'inventory_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleEditMedicine = (medicine) => {
    setSelectedMedicine(medicine);
    setEditDialogOpen(true);
  };

  const handleUpdateStock = (medicine) => {
    setSelectedMedicine(medicine);
    setStockDialogOpen(true);
  };

  const getStockStatus = (medicine) => {
    if (!medicine) {
      return { label: 'Good', color: 'success', icon: <Inventory /> };
    }

    const expiryDateValue = medicine.expiryDate ? new Date(medicine.expiryDate) : null;
    const now = new Date();
    const isExpired = expiryDateValue ? expiryDateValue < now : false;
    const isNearExpiry = expiryDateValue
      ? expiryDateValue < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      : false;

    const totalStock = typeof medicine.totalBaseStock === 'number' ? medicine.totalBaseStock : 0;
    const minStockLevel = typeof medicine.minStockLevel === 'number' ? medicine.minStockLevel : 0;
    const isLowStock = totalStock < minStockLevel;

    if (isExpired) return { label: 'Expired', color: 'error', icon: <Error /> };
    if (isLowStock)
      return { label: 'Low Stock', color: 'warning', icon: <Warning /> };
    if (isNearExpiry)
      return { label: 'Near Expiry', color: 'warning', icon: <Warning /> };
    return { label: 'Good', color: 'success', icon: <Inventory /> };
  };

  return (
    <Box sx={{ width: '100%', minHeight: '100vh' }}>
      <Typography variant="h4" gutterBottom>
        Inventory Management
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            alignItems="center"
            sx={{ mb: 2, flexWrap: 'wrap' }}
          >
            <TextField
              label="Search medicines..."
              value={searchTerm}
              fullWidth
              size="small"
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              InputProps={{
                endAdornment: (
                  <IconButton onClick={handleSearch} size="small">
                    <Search />
                  </IconButton>
                ),
              }}
              sx={{ minWidth: 180, flex: 1 }}
            />
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Category</InputLabel>
              <Select
                value={categoryFilter}
                label="Category"
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                {categories.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Status</InputLabel>
              <Select
                value={statusFilter}
                label="Status"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="lowStock">Low Stock</MenuItem>
                <MenuItem value="expired">Expired</MenuItem>
                <MenuItem value="nearExpiry">Near Expiry</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Sort By</InputLabel>
              <Select
                value={sortBy}
                label="Sort By"
                onChange={(e) => setSortBy(e.target.value)}
              >
                {sortOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <IconButton
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
              size="small"
              sx={{ mt: { xs: 1, md: 0 } }}
            >
              <Sort
                sx={{ transform: sortOrder === 'desc' ? 'rotate(180deg)' : 'none' }}
              />
            </IconButton>
            <Button
              variant="outlined"
              onClick={handleSearch}
              startIcon={<FilterList />}
              size="small"
              sx={{ minWidth: 100 }}
            >
              Apply
            </Button>
            <IconButton onClick={handleClearFilters} title="Clear Filters" size="small">
              <Clear />
            </IconButton>
          </Stack>

          {/* Action buttons and view toggle below */}
          <Stack direction="row" spacing={2} sx={{ mt: 1, flexWrap: 'wrap' }}>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setAddDialogOpen(true)}
            >
              Add Medicine
            </Button>
            <Button
              variant="outlined"
              startIcon={<DamageIcon />}
              onClick={() => setStockAdjustmentOpen(true)}
              color="warning"
            >
              Stock Adjustment
            </Button>
            <Button
              variant="outlined"
              startIcon={<GetApp />}
              onClick={exportToCSV}
              size="small"
            >
              Export
            </Button>
            <IconButton
              sx={{
                border: 2,
                borderColor: 'primary.main',
                bgcolor: viewMode === 'grid' ? 'primary.light' : 'transparent',
                color: 'primary.main',
              }}
              onClick={() => setViewMode(viewMode === 'table' ? 'grid' : 'table')}
              color="primary"
              title={`Switch to ${viewMode === 'table' ? 'Grid' : 'Table'} View`}
            >
              <ViewModule />
            </IconButton>
          </Stack>
        </CardContent>
      </Card>

      <Box sx={{ mb: 2 }}>
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          {total === 0
            ? 'No medicines found.'
            : `Showing ${total === 0 ? 0 : (page - 1) * rowsPerPage + 1} to ${Math.min(page * rowsPerPage, total)} of ${total} medicines`
          }
        </Alert>
      </Box>

      <Paper sx={{ width: '100%', mb: 2, overflowX: 'auto' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox"></TableCell>
                <TableCell>Medicine Name</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Manufacturer</TableCell>
                <TableCell>Packing</TableCell>
                <TableCell>Stock</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>Expiry Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={10} align="center">
                    <CircularProgress size={28} />
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={10} align="center">
                    <Alert severity="error">{error}</Alert>
                  </TableCell>
                </TableRow>
              ) : medicines.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} align="center">
                    <Typography variant="body2" color="text.secondary">
                      No medicines found.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                medicines
                  .filter(medicine => medicine && medicine.packing && medicine.stock)
                  .map((medicine) => {
                    const status = getStockStatus(medicine);
                    return (
                      <TableRow
                        key={medicine._id}
                        sx={{ '&:hover': { bgcolor: 'action.hover' } }}
                      >
                        <TableCell padding="checkbox"></TableCell>
                        <TableCell>
                          <Typography variant="subtitle2">{medicine.name}</Typography>
                          <Typography variant="caption" color="textSecondary">
                            Batch: {medicine.batchNumber}
                          </Typography>
                        </TableCell>
                        <TableCell>{medicine.medicineType}</TableCell>
                        <TableCell>{medicine.manufacturer}</TableCell>
                        <TableCell>
                          <Typography variant="caption">
                            {formatPacking(medicine.packing, medicine.medicineType)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {getStockDisplay(medicine)}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">
                            PKR {medicine.sellingPrice}/{
                              medicine.medicineType === 'Tablet'
                                ? 'tablet'
                                : medicine.medicineType === 'Capsule'
                                ? 'capsule'
                                : medicine.medicineType === 'Syrup'
                                ? 'bottle'
                                : medicine.medicineType === 'Injection'
                                ? 'vial'
                                : medicine.medicineType === 'Cream'
                                ? 'tube'
                                : medicine.medicineType === 'Drops'
                                ? 'bottle'
                                : medicine.medicineType === 'Drip'
                                ? 'drip'
                                : 'unit'
                            }
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {medicine.expiryDate
                            ? new Date(medicine.expiryDate).toLocaleDateString()
                            : '—'}
                        </TableCell>
                        <TableCell>
                          <Chip
                            icon={status.icon}
                            label={status.label}
                            color={status.color}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <IconButton
                            size="small"
                            onClick={() => handleUpdateStock(medicine)}
                            title="Update Stock"
                          >
                            <Inventory />
                          </IconButton>
                          {user?.role === 'admin' && (
                            <IconButton
                              size="small"
                              onClick={() => handleEditMedicine(medicine)}
                              title="Edit Medicine"
                            >
                              <Edit />
                            </IconButton>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 20, 50, 100]}
          component="div"
          count={total}
          rowsPerPage={rowsPerPage}
          page={page - 1}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{
            '& .MuiTablePagination-toolbar': {
              padding: 0,
              minHeight: 'auto',
            },
            '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
              margin: 0,
            },
          }}
        />
      </Paper>

      <AddMedicineDialog
        open={addDialogOpen}
        onClose={() => setAddDialogOpen(false)}
      />
      <EditMedicineDialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        medicine={selectedMedicine}
      />
      <StockUpdateDialog
        open={stockDialogOpen}
        onClose={() => setStockDialogOpen(false)}
        medicine={selectedMedicine}
      />
      <StockAdjustmentForm
        open={stockAdjustmentOpen}
        onClose={() => setStockAdjustmentOpen(false)}
        onSuccess={() => {
          setStockAdjustmentOpen(false);
          handleSearch();
        }}
      />
    </Box>
  );
};

export default InventoryList;