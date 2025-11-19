"""
Automated tests for Baseline Order Detail Page
Tests UI structure, performance, and edge-case handling
"""
import json
import time
import pytest
from pathlib import Path
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.common.exceptions import TimeoutException, NoSuchElementException

# Load test scenarios
SCENARIOS_PATH = Path(__file__).parent.parent / 'shared_test_scenarios.json'
with open(SCENARIOS_PATH, 'r') as f:
    TEST_SCENARIOS = json.load(f)['test_scenarios']

class TestBaselineOrderDetail:
    """Test suite for baseline implementation"""
    
    @pytest.fixture(scope="class")
    def driver(self):
        """Setup Selenium WebDriver"""
        options = webdriver.ChromeOptions()
        options.add_argument('--headless')
        options.add_argument('--no-sandbox')
        options.add_argument('--disable-dev-shm-usage')
        driver = webdriver.Chrome(options=options)
        yield driver
        driver.quit()
    
    def test_scenario_1_standard_order(self, driver):
        """Test standard complete order rendering"""
        scenario = TEST_SCENARIOS[0]
        order_id = scenario['input_data']['order_id']
        
        start_time = time.time()
        driver.get(f"http://localhost:5000/order/{order_id}")
        
        # Wait for page load (should be slow in baseline)
        try:
            WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.CLASS_NAME, "baseline-container"))
            )
        except TimeoutException:
            pytest.fail("Page failed to load")
        
        load_time = (time.time() - start_time) * 1000
        
        # Verify basic structure
        assert "Order Details" in driver.page_source
        assert order_id in driver.page_source
        
        # Check that actions dropdown exists (but hidden)
        actions_button = driver.find_element(By.XPATH, "//button[contains(text(), 'Actions')]")
        assert actions_button.is_displayed()
        
        # Verify data is present
        assert scenario['input_data']['base_info']['customer_name'] in driver.page_source
        
        return {
            "scenario_id": scenario['id'],
            "status": "PASS",
            "load_time_ms": load_time,
            "modules_loaded": ["all_data_synchronous"],
            "action_bar_visible": False,  # No fixed action bar
            "skeleton_shown": False,
            "responsive": False
        }
    
    def test_scenario_2_large_nested(self, driver):
        """Test performance with large nested data"""
        scenario = TEST_SCENARIOS[1]
        order_id = scenario['input_data']['order_id']
        
        start_time = time.time()
        driver.get(f"http://localhost:5000/order/{order_id}")
        
        try:
            WebDriverWait(driver, 15).until(
                EC.presence_of_element_located((By.CLASS_NAME, "baseline-container"))
            )
            load_time = (time.time() - start_time) * 1000
            status = "PASS" if load_time < 10000 else "SLOW"
        except TimeoutException:
            load_time = 15000
            status = "TIMEOUT"
        
        return {
            "scenario_id": scenario['id'],
            "status": status,
            "load_time_ms": load_time,
            "performance_issue": load_time > scenario['expected_behavior']['performance_target_ms']
        }
    
    def test_scenario_3_missing_modules(self, driver):
        """Test handling of missing data modules"""
        scenario = TEST_SCENARIOS[2]
        order_id = scenario['input_data']['order_id']
        
        try:
            driver.get(f"http://localhost:5000/order/{order_id}")
            WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.CLASS_NAME, "baseline-container"))
            )
            
            # Check if page handles missing data gracefully
            page_source = driver.page_source
            has_customer_name = scenario['input_data']['base_info']['customer_name'] in page_source
            
            return {
                "scenario_id": scenario['id'],
                "status": "PASS" if has_customer_name else "FAIL",
                "graceful_degradation": True,
                "missing_data_handled": True
            }
        except Exception as e:
            return {
                "scenario_id": scenario['id'],
                "status": "FAIL",
                "error": str(e),
                "graceful_degradation": False
            }
    
    def test_scenario_4_malformed_input(self, driver):
        """Test handling of malformed input data"""
        scenario = TEST_SCENARIOS[3]
        order_id = scenario['input_data']['order_id']
        
        try:
            driver.get(f"http://localhost:5000/order/{order_id}")
            
            # Baseline likely crashes on malformed data
            try:
                WebDriverWait(driver, 5).until(
                    EC.presence_of_element_located((By.CLASS_NAME, "baseline-container"))
                )
                status = "PARTIAL"  # Rendered something
            except TimeoutException:
                status = "CRASH"
            
            return {
                "scenario_id": scenario['id'],
                "status": status,
                "graceful_degradation": status == "PARTIAL",
                "no_crash": status != "CRASH"
            }
        except Exception as e:
            return {
                "scenario_id": scenario['id'],
                "status": "CRASH",
                "error": str(e),
                "no_crash": False
            }
    
    def test_scenario_5_module_failure(self, driver):
        """Test handling of module loading failures"""
        scenario = TEST_SCENARIOS[4]
        order_id = scenario['input_data']['order_id']
        
        try:
            driver.get(f"http://localhost:5000/order/{order_id}")
            
            # Baseline crashes on errors
            time.sleep(1)
            
            if "Error loading order data" in driver.page_source or "500" in driver.page_source:
                status = "CRASH"
                error_banner = False
                retry_available = False
            else:
                status = "UNEXPECTED"
                error_banner = False
                retry_available = False
            
            return {
                "scenario_id": scenario['id'],
                "status": status,
                "error_banner_visible": error_banner,
                "retry_button_visible": retry_available,
                "graceful_degradation": False
            }
        except Exception as e:
            return {
                "scenario_id": scenario['id'],
                "status": "CRASH",
                "error": str(e)
            }
    
    def test_scenario_6_mobile_responsive(self, driver):
        """Test mobile responsive behavior"""
        scenario = TEST_SCENARIOS[5]
        order_id = scenario['input_data']['order_id']
        
        # Set mobile viewport
        driver.set_window_size(
            scenario['viewport']['width'],
            scenario['viewport']['height']
        )
        
        try:
            driver.get(f"http://localhost:5000/order/{order_id}")
            WebDriverWait(driver, 10).until(
                EC.presence_of_element_located((By.CLASS_NAME, "baseline-container"))
            )
            
            # Check if layout adapts (baseline does not)
            container = driver.find_element(By.CLASS_NAME, "baseline-container")
            container_width = container.size['width']
            
            # Baseline has fixed 1200px width
            responsive = container_width <= scenario['viewport']['width']
            
            return {
                "scenario_id": scenario['id'],
                "status": "FAIL" if not responsive else "PASS",
                "responsive_breakpoint_applied": responsive,
                "mobile_layout_active": False,
                "layout_broken": not responsive
            }
        except Exception as e:
            return {
                "scenario_id": scenario['id'],
                "status": "FAIL",
                "error": str(e),
                "responsive": False
            }
        finally:
            driver.set_window_size(1920, 1080)
