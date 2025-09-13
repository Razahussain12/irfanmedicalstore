import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Typography,
  Box,
  Alert,
  Autocomplete,
  CircularProgress,
} from '@mui/material';
import {
  Warning as WarningIcon,
  Person as PersonIcon,
  BrokenImage as DamageIcon,
} from '@mui/icons-material';
import { createStockAdjustment } from '../../store/slices/stockAdjustmentSlice';
import { fetchMedicines } from '../../store/slices/medicineSlice';
import { showSnackbar } from '../../store/slices/notificationSlice';

const StockAdjustmentForm = ({ open, onClose, onSuccess }) => {
  const dispatch = useDispatch();
  const { medicines } = useSelector((state) => state.medicines);
  const { loading } = useSelector((state) => state.stockAdjustments);

  const [formData, setFormData] = useState({
    medicineId: '',
    adjustmentType: '',
    quantity: '',
    unit: '',
    reason: '',
    employeeName: '',
    damageDescription: '',
    notes: '',
    category: '',
    estimatedPrice: 0,
  });

  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      dispatch(fetchMedicines({ limit: 1000 }));
    }
  }, [open, dispatch]);

  useEffect(() => {
    if (!open) {
      setFormData({
        medicineId: '',
        adjustmentType: '',
        quantity: '',
        unit: '',
        reason: '',
        employeeName: '',
        damageDescription: '',
        notes: '',
        category: '',
        estimatedPrice: 0,
      });
      setSelectedMedicine(null);
      setErrors({});
    }
  }, [open]);

  const getAvailableUnits = (medicine) => {
    if (!medicine) return [];

    const category = medicine.category?.toLowerCase();
    switch (category) {
      case 'tablets':
      case 'capsules':
        return ['tablets', 'strips', 'boxes'];
      case 'syrups':
      case 'drops':
        return ['bottles'];
      case 'injections':
        return ['pieces', 'dozens'];
      case 'creams':
        return ['tubes'];
      case 'drips':
        return ['bags'];
      default:
        return [
          'tablets',
          'strips',
          'boxes',
          'bottles',
          'pieces',
          'dozens',
          'tubes',
          'bags',
        ];
    }
  };

  const calculateEstimatedValue = () => {
    if (!selectedMedicine || !formData.quantity || !formData.unit) return 0;

    const quantity = parseInt(formData.quantity);
    const medicine = selectedMedicine;

    switch (formData.unit) {
      case 'tablets':
        return quantity * (medicine.pricePerTablet || 0);
      case 'strips':
        return quantity * (medicine.pricePerStrip || 0);
      case 'boxes':
        return quantity * (medicine.pricePerBox || 0);
      case 'bottles':
        return quantity * (medicine.pricePerBottle || 0);
      case 'pieces':
        return quantity * (medicine.pricePerPiece || 0);
      case 'dozens':
        return quantity * (medicine.pricePerDozen || 0);
      case 'tubes':
        return quantity * (medicine.pricePerTube || 0);
      case 'bags':
        return quantity * (medicine.pricePerBag || 0);
      default:
        return 0;
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => {
      const newData = {
        ...prev,
        [field]: value,
      };

      if ((field === 'quantity' || field === 'unit') && selectedMedicine) {
        const quantity = parseInt(field === 'quantity' ? value : prev.quantity) || 0;
        const unit = field === 'unit' ? value : prev.unit;

        if (quantity && unit && selectedMedicine) {
          let pricePerUnit = 0;
          const basePrice = selectedMedicine.sellingPrice || 0;

          switch (unit) {
            case 'tablets':
              pricePerUnit = basePrice;
              break;
            case 'strips':
              pricePerUnit = basePrice * (selectedMedicine.packing?.stripToTablets || 1);
              break;
            case 'boxes':
              pricePerUnit =
                basePrice *
                (selectedMedicine.packing?.totalTabletsPerBox ||
                  selectedMedicine.packing?.boxToStrips *
                    selectedMedicine.packing?.stripToTablets ||
                  1);
              break;
            case 'bottles':
            case 'pieces':
            case 'dozens':
            case 'tubes':
            case 'bags':
              pricePerUnit = basePrice;
              break;
            default:
              break;
          }
          newData.estimatedPrice = quantity * pricePerUnit;
        }
      }

      return newData;
    });

    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: null,
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.medicineId) newErrors.medicineId = 'Medicine is required';
    if (!formData.adjustmentType)
      newErrors.adjustmentType = 'Adjustment type is required';
    if (!formData.quantity || formData.quantity <= 0)
      newErrors.quantity = 'Valid quantity is required';
    if (!formData.unit) newErrors.unit = 'Unit is required';
    if (!formData.reason.trim()) newErrors.reason = 'Reason is required';

    if (formData.adjustmentType === 'employee' && !formData.employeeName.trim()) {
      newErrors.employeeName = 'Employee name is required';
    }

    if (formData.adjustmentType === 'damage' && !formData.damageDescription.trim()) {
      newErrors.damageDescription = 'Damage description is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const adjustmentData = {
        medicineId: formData.medicineId,
        adjustmentType: formData.adjustmentType,
        quantity: parseInt(formData.quantity),
        unit: formData.unit,
        reason: formData.reason.trim(),
        employeeName:
          formData.adjustmentType === 'employee'
            ? formData.employeeName.trim()
            : undefined,
        damageDescription:
          formData.adjustmentType === 'damage'
            ? formData.damageDescription.trim()
            : undefined,
        notes: formData.notes.trim() || undefined,
      };

      await dispatch(createStockAdjustment(adjustmentData)).unwrap();

      dispatch(
        showSnackbar({
          message: 'Stock adjustment created successfully',
          variant: 'success',
        })
      );

      onSuccess?.();
      onClose();
    } catch (error) {
      dispatch(
        showSnackbar({
          message: error.message || 'Failed to create stock adjustment',
          variant: 'error',
        })
      );
    }
  };

  const availableUnits = getAvailableUnits(selectedMedicine);
  const estimatedValue = calculateEstimatedValue();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { overflow: 'hidden' },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <WarningIcon color="warning" />
          <Typography variant="h6">Stock Adjustment</Typography>
        </Box>
        <Typography variant="body2" color="text.secondary">
          Record damaged medicines or medicines given to employees
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Autocomplete
              options={medicines || []}
              getOptionLabel={(option) => `${option.name} - ${option.manufacturer}`}
              value={selectedMedicine}
              onChange={(event, newValue) => {
                setSelectedMedicine(newValue);
                handleInputChange('medicineId', newValue?._id || '');

                if (newValue) {
                  let defaultUnit = '';
                  switch (newValue.category) {
                    case 'Tablet':
                    case 'Capsule':
                      defaultUnit = 'tablets';
                      break;
                    case 'Syrup':
                      defaultUnit = 'bottles';
                      break;
                    case 'Injection':
                      defaultUnit = 'pieces';
                      break;
                    case 'Cream':
                      defaultUnit = 'tubes';
                      break;
                    case 'Drops':
                      defaultUnit = 'bottles';
                      break;
                    default:
                      defaultUnit = 'pieces';
                  }

                  setFormData((prev) => ({
                    ...prev,
                    medicineId: newValue._id,
                    unit: defaultUnit,
                    category: newValue.category,
                  }));
                } else {
                  setFormData((prev) => ({
                    ...prev,
                    medicineId: '',
                    unit: '',
                    category: '',
                  }));
                }
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Medicine"
                  error={!!errors.medicineId}
                  helperText={errors.medicineId || `${medicines?.length || 0} medicines available`}
                  size="small"
                />
              )}
              renderOption={(props, option) => {
                const { key, ...otherProps } = props;
                return (
                  <Box component="li" key={key} {...otherProps}>
                    <Box>
                      <Typography variant="body2" fontWeight="medium">
                        {option.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {option.category} • Stock: {option.currentStock} • Exp:{ ' '}
                        {new Date(option.expiryDate).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </Box>
                );
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <FormControl fullWidth error={!!errors.adjustmentType}>
              <InputLabel>Adjustment Type</InputLabel>
              <Select
                value={formData.adjustmentType}
                onChange={(e) => handleInputChange('adjustmentType', e.target.value)}
                label="Adjustment Type"
              >
                <MenuItem value="damage">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <DamageIcon fontSize="small" />
                    Damaged Medicine
                  </Box>
                </MenuItem>
                <MenuItem value="employee">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PersonIcon fontSize="small" />
                    Given to Employee
                  </Box>
                </MenuItem>
              </Select>
              {errors.adjustmentType && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ mt: 0.5, ml: 1.5 }}
                >
                  {errors.adjustmentType}
                </Typography>
              )}
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={3}>
            <TextField
              fullWidth
              label="Quantity"
              type="number"
              value={formData.quantity}
              onChange={(e) => handleInputChange('quantity', e.target.value)}
              error={!!errors.quantity}
              helperText={errors.quantity}
              inputProps={{ min: 1 }}
            />
          </Grid>

          <Grid item xs={12} sm={3}>
            <FormControl fullWidth error={!!errors.unit}>
              <InputLabel>Unit</InputLabel>
              <Select
                value={formData.unit}
                onChange={(e) => handleInputChange('unit', e.target.value)}
                label="Unit"
                disabled={!selectedMedicine}
              >
                {availableUnits.map((unit) => (
                  <MenuItem key={unit} value={unit}>
                    {unit.charAt(0).toUpperCase() + unit.slice(1)}
                  </MenuItem>
                ))}
              </Select>
              {errors.unit && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ mt: 0.5, ml: 1.5 }}
                >
                  {errors.unit}
                </Typography>
              )}
            </FormControl>
          </Grid>

          {selectedMedicine && (
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Category"
                value={selectedMedicine.category || ''}
                disabled
                size="small"
                sx={{ bgcolor: 'action.hover' }}
              />
            </Grid>
          )}

          {(estimatedValue > 0 ||
            formData.estimatedPrice > 0 ||
            (formData.quantity && formData.unit && selectedMedicine)) && (
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Estimated Value"
                value={`PKR ${(formData.estimatedPrice || estimatedValue || 0).toLocaleString()}`}
                disabled
                size="small"
                sx={{ bgcolor: 'action.hover' }}
              />
            </Grid>
          )}

          <Grid item xs={12}>
            <FormControl fullWidth error={!!errors.reason}>
              <InputLabel>Reason</InputLabel>
              <Select
                value={formData.reason}
                onChange={(e) => handleInputChange('reason', e.target.value)}
                label="Reason"
                size="small"
              >
                <MenuItem value="Expired medicine">Expired medicine</MenuItem>
                <MenuItem value="Broken packaging">Broken packaging</MenuItem>
                <MenuItem value="Staff medication">Staff medication</MenuItem>
                <MenuItem value="Damaged goods">Damaged goods</MenuItem>
                <MenuItem value="Quality issues">Quality issues</MenuItem>
                <MenuItem value="Return to supplier">Return to supplier</MenuItem>
                <MenuItem value="Sample distribution">Sample distribution</MenuItem>
                <MenuItem value="Theft/Loss">Theft/Loss</MenuItem>
                <MenuItem value="Others">Others</MenuItem>
              </Select>
              {errors.reason && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ mt: 0.5, ml: 1.5 }}
                >
                  {errors.reason}
                </Typography>
              )}
            </FormControl>
          </Grid>

          {formData.adjustmentType === 'employee' && (
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Employee Name"
                value={formData.employeeName}
                onChange={(e) => handleInputChange('employeeName', e.target.value)}
                error={!!errors.employeeName}
                helperText={errors.employeeName}
                placeholder="Enter employee name"
              />
            </Grid>
          )}

          {formData.adjustmentType === 'damage' && (
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Damage Description"
                multiline
                rows={2}
                value={formData.damageDescription}
                onChange={(e) =>
                  handleInputChange('damageDescription', e.target.value)
                }
                error={!!errors.damageDescription}
                helperText={errors.damageDescription}
                placeholder="Describe the damage (e.g., water damage, expired, broken packaging)"
              />
            </Grid>
          )}

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Additional Notes (Optional)"
              multiline
              rows={2}
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              placeholder="Any additional information or comments"
            />
          </Grid>

          {selectedMedicine && formData.quantity && (
            <Grid item xs={12}>
              <Alert
                severity={
                  (selectedMedicine.stock?.totalTablets || 0) <
                  parseInt(formData.quantity || 0)
                    ? 'error'
                    : 'warning'
                }
              >
                <Typography variant="body2">
                  Current Stock:{ ' '}
                  <strong>{selectedMedicine.stock?.totalTablets || 0}</strong>{' '}
                  {formData.unit || 'units'}
                  {(selectedMedicine.stock?.totalTablets || 0) <
                    parseInt(formData.quantity || 0) && (
                    <span style={{ color: 'red' }}> - Insufficient stock!</span>
                  )}
                </Typography>
              </Alert>
            </Grid>
          )}
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 1 }}>
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={
            loading ||
            (selectedMedicine &&
              formData.quantity &&
              selectedMedicine.currentStock < parseInt(formData.quantity || 0))
          }
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {loading ? 'Creating...' : 'Create Adjustment'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default StockAdjustmentForm;