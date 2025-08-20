# -*- coding: utf-8 -*-
import tkinter as tk
from tkinter import ttk, messagebox, filedialog
import csv
import os
import re
from typing import Dict, List, Optional, Any
from dataclasses import dataclass
from enum import Enum
from datetime import datetime

class ComponentType(Enum):
    """Типы компонентов"""
    CPU = "processors"
    MOTHERBOARD = "motherboards"
    RAM = "ram"
    GPU = "gpus"
    COOLER = "coolers"
    PSU = "psu"
    CASE = "cases"
    STORAGE = "storage"

@dataclass
class FilterResult:
    """Результат фильтрации"""
    total_items: int
    filtered_items: int
    filter_applied: bool
    filter_reason: str

class PowerCalculator:
    """Калькулятор энергопотребления"""
    
    def __init__(self):
        # Базовые значения энергопотребления
        self.base_consumption = {
            'motherboard': 30,  # Вт
            'ram_per_gb': 0.5,  # Вт на ГБ
            'storage': 10,      # Вт (SSD/HDD)
            'fans': 20,         # Вт (вентиляторы)
            'other': 20         # Вт (прочее)
        }
    
    def calculate_total_power(self, selected_components: Dict[ComponentType, Dict[str, Any]]) -> Dict[str, Any]:
        """Расчет общего энергопотребления сборки"""
        total_power = 0
        breakdown = {}
        
        # CPU
        cpu = selected_components.get(ComponentType.CPU)
        if cpu:
            cpu_power = self._extract_number(cpu.get('tdp_w', 0))
            total_power += cpu_power
            breakdown['CPU'] = cpu_power
        
        # GPU
        gpu = selected_components.get(ComponentType.GPU)
        if gpu:
            gpu_power = self._extract_number(gpu.get('tdp_w', 0))
            total_power += gpu_power
            breakdown['GPU'] = gpu_power
        
        # RAM
        ram = selected_components.get(ComponentType.RAM)
        if ram:
            ram_gb = self._extract_number(ram.get('volume_gb', 16))
            ram_power = ram_gb * self.base_consumption['ram_per_gb']
            total_power += ram_power
            breakdown['RAM'] = ram_power
        
        # Материнская плата
        if selected_components.get(ComponentType.MOTHERBOARD):
            total_power += self.base_consumption['motherboard']
            breakdown['Материнская плата'] = self.base_consumption['motherboard']
        
        # Кулер (если указан TDP)
        cooler = selected_components.get(ComponentType.COOLER)
        if cooler:
            cooler_power = 10  # Базовое значение для кулера
            total_power += cooler_power
            breakdown['Кулер'] = cooler_power

        # Накопители (STORAGE)
        storage = selected_components.get(ComponentType.STORAGE)
        if storage:
            storage_type = storage.get('type', '').upper()
            if 'HDD' in storage_type:
                storage_power = 8  # HDD потребляет больше
            elif 'SSD' in storage_type or 'M.2' in storage_type:
                storage_power = 3  # SSD потребляет меньше
            else:
                storage_power = self.base_consumption['storage']  # Базовое значение
            total_power += storage_power
        else:
            # Если накопитель не выбран, используем базовое значение
            total_power += self.base_consumption['storage']
        total_power += self.base_consumption['fans']
        total_power += self.base_consumption['other']
        
        if storage:
            breakdown['Накопители'] = storage_power
        else:
            breakdown['Накопители'] = self.base_consumption['storage']
        breakdown['Вентиляторы'] = self.base_consumption['fans']
        breakdown['Прочее'] = self.base_consumption['other']
        
        # Рекомендуемая мощность БП (+ 100Вт запас)
        recommended_psu = total_power + 100
        
        return {
            'total_power': round(total_power),
            'recommended_psu': round(recommended_psu),
            'breakdown': breakdown
        }
    
    def _extract_number(self, value) -> float:
        """Извлечение числового значения из строки"""
        if isinstance(value, (int, float)):
            return float(value)
        
        if isinstance(value, str):
            # Ищем первое число в строке
            match = re.search(r'(\d+(?:\.\d+)?)', value.replace(',', '.'))
            if match:
                return float(match.group(1))
        
        return 0.0
    
    def filter_compatible_psu(self, psu_list: List[Dict[str, Any]], recommended_power: int) -> List[Dict[str, Any]]:
        """Фильтрация БП по рекомендуемой мощности"""
        compatible_psu = []
        
        for psu in psu_list:
            psu_wattage = self._extract_number(psu.get('wattage', 0))
            if psu_wattage >= recommended_power:
                compatible_psu.append(psu)
        
        # Сортируем по мощности
        compatible_psu.sort(key=lambda x: self._extract_number(x.get('wattage', 0)))
        
        return compatible_psu

class StrictCompatibilityMatrix:
    """Строгая матрица совместимости компонентов"""
    
    def __init__(self):
        # Детальная совместимость сокетов
        self.socket_compatibility = {
            'LGA1700': {
                'brand': 'INTEL',
                'ram_types': ['DDR5', 'DDR4'],
                'generations': ['12th', '13th', '14th'],
                'aliases': ['1700', 'LGA 1700', 'LGA1700', 'FCLGA1700']
            },
            'LGA1200': {
                'brand': 'INTEL', 
                'ram_types': ['DDR4'],
                'generations': ['10th', '11th'],
                'aliases': ['1200', 'LGA 1200', 'LGA1200', 'FCLGA1200']
            },
            'LGA1151': {
                'brand': 'INTEL',
                'ram_types': ['DDR4'],
                'generations': ['6th', '7th', '8th', '9th'],
                'aliases': ['1151', 'LGA 1151', 'LGA1151', 'FCLGA1151']
            },
            'LGA1851': {
                'brand': 'INTEL',
                'ram_types': ['DDR5'],
                'generations': ['15th'],
                'aliases': ['1851', 'LGA 1851', 'LGA1851', 'FCLGA1851']
            },
            'AM5': {
                'brand': 'AMD',
                'ram_types': ['DDR5'],
                'generations': ['7000', '8000', '9000'],
                'aliases': ['AM5', 'AM 5', 'Socket AM5']
            },
            'AM4': {
                'brand': 'AMD',
                'ram_types': ['DDR4'],
                'generations': ['1000', '2000', '3000', '4000', '5000'],
                'aliases': ['AM4', 'AM 4', 'Socket AM4']
            },
            'TRX40': {
                'brand': 'AMD',
                'ram_types': ['DDR4'],
                'generations': ['3000'],
                'aliases': ['TRX40', 'TRX 40', 'Socket TRX40']
            },
            'TR4': {
                'brand': 'AMD',
                'ram_types': ['DDR4'],
                'generations': ['1000', '2000'],
                'aliases': ['TR4', 'TR 4', 'Socket TR4']
            }
        }
        
        # Строгая совместимость форм-факторов
        self.form_factor_compatibility = {
            'E-ATX': {
                'compatible_cases': ['Full Tower', 'Super Tower', 'E-ATX Tower'],
                'min_width': 305,
                'min_height': 330
            },
            'ATX': {
                'compatible_cases': ['Full Tower', 'Mid Tower', 'ATX Tower', 'Super Tower', 'E-ATX Tower'],
                'min_width': 244,
                'min_height': 305
            },
            'mATX': {
                'compatible_cases': ['Full Tower', 'Mid Tower', 'Mini Tower', 'mATX Case', 'ATX Tower', 'Super Tower', 'E-ATX Tower'],
                'min_width': 244,
                'min_height': 244
            },
            'Mini-ITX': {
                'compatible_cases': ['Full Tower', 'Mid Tower', 'Mini Tower', 'Mini-ITX Case', 'mATX Case', 'ATX Tower', 'Super Tower', 'E-ATX Tower'],
                'min_width': 170,
                'min_height': 170
            },
            'ITX': {
                'compatible_cases': ['Full Tower', 'Mid Tower', 'Mini Tower', 'Mini-ITX Case', 'mATX Case', 'ATX Tower', 'Super Tower', 'E-ATX Tower'],
                'min_width': 170,
                'min_height': 170
            }
        }
        
        # Стандартные размеры GPU по сериям (примерные)
        self.gpu_dimensions = {
            'RTX 4090': {'length': 336, 'width': 140, 'height': 75},
            'RTX 4080': {'length': 310, 'width': 137, 'height': 61},
            'RTX 4070': {'length': 245, 'width': 111, 'height': 40},
            'RTX 3090': {'length': 313, 'width': 138, 'height': 61},
            'RTX 3080': {'length': 285, 'width': 112, 'height': 40},
            'RTX 3070': {'length': 242, 'width': 112, 'height': 40},
            'RX 7900': {'length': 287, 'width': 120, 'height': 51},
            'RX 7800': {'length': 267, 'width': 111, 'height': 40},
            'RX 7700': {'length': 245, 'width': 111, 'height': 40}
        }
    
    def normalize_socket(self, socket_str: str) -> Optional[str]:
        """Нормализация сокета к стандартному виду"""
        if not socket_str:
            return None
            
        socket_clean = socket_str.strip().upper()
        
        for standard_socket, info in self.socket_compatibility.items():
            if standard_socket == socket_clean:
                return standard_socket
            
            for alias in info['aliases']:
                if alias.upper() == socket_clean:
                    return standard_socket
        
        return socket_clean
    
    def normalize_form_factor(self, form_factor: str) -> str:
        """Строгая нормализация форм-фактора"""
        if not form_factor:
            return ""
        
        ff = form_factor.strip().upper()
        
        # Расширенные синонимы
        synonyms = {
            'MICRO-ATX': 'mATX',
            'MICROATX': 'mATX',
            'MICRO ATX': 'mATX',
            'MATX': 'mATX',
            'MINI ITX': 'Mini-ITX',
            'MINIITX': 'Mini-ITX',
            'MINI-ITX': 'Mini-ITX',
            'ITX': 'Mini-ITX',
            'EXTENDED ATX': 'E-ATX',
            'EATX': 'E-ATX',
            'E-ATX': 'E-ATX',
            'STANDARD ATX': 'ATX',
            'FULL ATX': 'ATX'
        }
        
        normalized = synonyms.get(ff, form_factor.strip())
        
        # Дополнительная проверка
        for standard_ff in self.form_factor_compatibility.keys():
            if standard_ff.upper() == normalized.upper():
                return standard_ff
        
        return normalized
    
    def get_cpu_brand(self, cpu_model: str) -> str:
        """Строгое определение бренда процессора"""
        if not cpu_model:
            return ""
        
        model_upper = cpu_model.upper()
        
        # Intel индикаторы (более строгие)
        intel_indicators = [
            'INTEL', 'I3-', 'I5-', 'I7-', 'I9-', 'CORE I', 'PENTIUM', 
            'CELERON', 'XEON', 'CORE(TM) I'
        ]
        
        # AMD индикаторы (более строгие)
        amd_indicators = [
            'AMD', 'RYZEN', 'ATHLON', 'THREADRIPPER', 'EPYC', 
            'FX-', 'A4-', 'A6-', 'A8-', 'A10-', 'A12-'
        ]
        
        # Проверяем Intel
        for indicator in intel_indicators:
            if indicator in model_upper:
                return 'INTEL'
        
        # Проверяем AMD
        for indicator in amd_indicators:
            if indicator in model_upper:
                return 'AMD'
        
        return ""
    
    def get_ram_type(self, ram_model: str, ram_type: str = "") -> str:
        """Строгое определение типа памяти"""
        combined_text = f"{ram_model} {ram_type}".upper()
        
        # Строгая проверка DDR типов
        if re.search(r'DDR5[-\s]?', combined_text) or 'DDR5' in combined_text:
            return 'DDR5'
        elif re.search(r'DDR4[-\s]?', combined_text) or 'DDR4' in combined_text:
            return 'DDR4'
        elif re.search(r'DDR3[-\s]?', combined_text) or 'DDR3' in combined_text:
            return 'DDR3'
        elif re.search(r'DDR2[-\s]?', combined_text) or 'DDR2' in combined_text:
            return 'DDR2'
        
        return ""
    
    def get_motherboard_ram_type(self, mb_ram_type: str) -> str:
        """Определение типа памяти поддерживаемого материнской платой"""
        if not mb_ram_type:
            return ""
        
        ram_type_upper = mb_ram_type.upper()
        
        # Ищем DDR типы в поле ram_type материнской платы
        if 'DDR5' in ram_type_upper:
            return 'DDR5'
        elif 'DDR4' in ram_type_upper:
            return 'DDR4'
        elif 'DDR3' in ram_type_upper:
            return 'DDR3'
        elif 'DDR2' in ram_type_upper:
            return 'DDR2'
        
        return ""
    
    def get_gpu_estimated_length(self, gpu_model: str) -> float:
        """Оценка длины видеокарты по модели"""
        if not gpu_model:
            return 250.0  # Стандартная длина
        
        model_upper = gpu_model.upper()
        
        # Ищем серию в названии
        for series, dimensions in self.gpu_dimensions.items():
            if series.replace(' ', '').upper() in model_upper.replace(' ', ''):
                return dimensions['length']
        
        # Эвристическая оценка по названию
        if any(x in model_upper for x in ['4090', '3090', 'TITAN']):
            return 330.0
        elif any(x in model_upper for x in ['4080', '3080', '7900']):
            return 310.0
        elif any(x in model_upper for x in ['4070', '3070', '7800']):
            return 270.0
        elif any(x in model_upper for x in ['4060', '3060', '7700']):
            return 245.0
        
        return 250.0  # Средняя длина
    
    def _extract_number(self, value) -> float:
        """Извлечение числового значения"""
        if isinstance(value, (int, float)):
            return float(value)
        
        if isinstance(value, str):
            # Убираем запятые и ищем число
            clean_value = value.replace(',', '.').replace(' ', '')
            match = re.search(r'(\d+(?:\.\d+)?)', clean_value)
            if match:
                return float(match.group(1))
        
        return 0.0
    
    def check_socket_compatibility(self, cpu_socket: str, mb_socket: str) -> tuple[bool, str]:
        """Строгая проверка совместимости сокетов"""
        if not cpu_socket or not mb_socket:
            return False, "Сокет не указан"
        
        cpu_normalized = self.normalize_socket(cpu_socket)
        mb_normalized = self.normalize_socket(mb_socket)
        
        if cpu_normalized == mb_normalized:
            return True, f"Сокеты совместимы: {cpu_normalized}"
        
        return False, f"Несовместимые сокеты: CPU {cpu_normalized} ≠ MB {mb_normalized}"
    
    def check_ram_compatibility_with_motherboard(self, ram_type: str, mb_ram_type: str) -> tuple[bool, str]:
        """Строгая проверка совместимости памяти с материнской платой"""
        if not ram_type:
            return False, "Тип памяти не определен"
        
        if not mb_ram_type:
            return True, "Тип памяти материнской платы не указан"
        
        mb_supported_type = self.get_motherboard_ram_type(mb_ram_type)
        
        if not mb_supported_type:
            return True, "Не удалось определить поддерживаемый тип памяти материнской платы"
        
        if ram_type == mb_supported_type:
            return True, f"Память {ram_type} совместима с материнской платой ({mb_supported_type})"
        
        return False, f"Память {ram_type} несовместима с материнской платой (поддерживает {mb_supported_type})"
    
    def check_ram_compatibility(self, cpu_socket: str, ram_type: str) -> tuple[bool, str]:
        """Строгая проверка совместимости памяти"""
        if not cpu_socket:
            return False, "Сокет CPU не указан"
        
        cpu_normalized = self.normalize_socket(cpu_socket)
        if cpu_normalized not in self.socket_compatibility:
            return False, f"Неизвестный сокет: {cpu_normalized}"
        
        socket_info = self.socket_compatibility[cpu_normalized]
        supported_ram = socket_info['ram_types']
        
        if ram_type in supported_ram:
            return True, f"Память {ram_type} поддерживается"
        
        return False, f"Память {ram_type} несовместима (поддерживается: {', '.join(supported_ram)})"
    
    def check_motherboard_case_compatibility(self, mb_form_factor: str, case_form_factor: str) -> tuple[bool, str]:
        """Строгая проверка совместимости материнской платы с корпусом"""
        if not mb_form_factor:
            return False, "Форм-фактор материнской платы не указан"
        
        mb_ff = self.normalize_form_factor(mb_form_factor)
        if mb_ff not in self.form_factor_compatibility:
            return False, f"Неизвестный форм-фактор материнской платы: {mb_ff}"
        
        compatible_cases = self.form_factor_compatibility[mb_ff]['compatible_cases']
        
        # Проверяем совместимость
        case_upper = case_form_factor.upper()
        for compatible_case in compatible_cases:
            if compatible_case.upper() in case_upper or case_upper in compatible_case.upper():
                return True, f"Материнская плата {mb_ff} поместится в корпус {case_form_factor}"
        
        return False, f"Материнская плата {mb_ff} не поместится в корпус {case_form_factor}"
    
    def check_cooler_height_compatibility(self, cooler_height: float, case_max_height: float) -> tuple[bool, str]:
        """Строгая проверка высоты кулера"""
        if cooler_height <= 0:
            return True, "Высота кулера не указана"
        
        if case_max_height <= 0:
            return True, "Максимальная высота кулера в корпусе не указана"
        
        if cooler_height <= case_max_height:
            return True, f"Кулер поместится (высота {cooler_height}мм ≤ {case_max_height}мм)"
        
        return False, f"Кулер не поместится (высота {cooler_height}мм > {case_max_height}мм)"
    
    def check_gpu_length_compatibility(self, gpu_model: str, case_max_length: float) -> tuple[bool, str]:
        """Строгая проверка длины видеокарты"""
        gpu_length = self.get_gpu_estimated_length(gpu_model)
        
        if case_max_length <= 0:
            return True, "Максимальная длина GPU в корпусе не указана"
        
        if gpu_length <= case_max_length:
            return True, f"Видеокарта поместится (длина ~{gpu_length}мм ≤ {case_max_length}мм)"
        
        return False, f"Видеокарта не поместится (длина ~{gpu_length}мм > {case_max_length}мм)"
    
    def check_cooler_socket_support(self, cooler_sockets: str, cpu_socket: str) -> tuple[bool, str]:
        """Проверка поддержки сокета кулером"""
        if not cooler_sockets or not cpu_socket:
            return True, "Информация о поддерживаемых сокетах отсутствует"
        
        cpu_normalized = self.normalize_socket(cpu_socket)
        supported_sockets = cooler_sockets.upper()
        
        # Проверяем прямое совпадение
        if cpu_normalized and cpu_normalized.upper() in supported_sockets:
            return True, f"Кулер поддерживает сокет {cpu_normalized}"
        
        # Проверяем алиасы
        if cpu_normalized in self.socket_compatibility:
            socket_info = self.socket_compatibility[cpu_normalized]
            for alias in socket_info['aliases']:
                if alias.upper() in supported_sockets:
                    return True, f"Кулер поддерживает сокет {cpu_normalized} (как {alias})"
        
        return False, f"Кулер не поддерживает сокет {cpu_normalized}"
    
    def check_psu_power_compatibility(self, total_power: int, psu_wattage: int) -> tuple[bool, str]:
        """Строгая проверка мощности БП"""
        if psu_wattage <= 0:
            return False, "Мощность БП не указана"
        
        if total_power <= 0:
            return True, "Потребление системы не рассчитано"
        
        recommended_power = total_power + 100  # Запас 100Вт
        
        if psu_wattage >= recommended_power:
            efficiency = (total_power / psu_wattage) * 100
            return True, f"БП подходит ({psu_wattage}Вт ≥ {recommended_power}Вт, загрузка ~{efficiency:.1f}%)"
        
        return False, f"БП недостаточной мощности ({psu_wattage}Вт < {recommended_power}Вт)"

class StrictFilterEngine:
    """Строгий движок фильтрации компонентов"""
    
    def __init__(self, compatibility_matrix: StrictCompatibilityMatrix, power_calculator: PowerCalculator):
        self.compatibility_matrix = compatibility_matrix
        self.power_calculator = power_calculator
    
    def is_component_strictly_compatible(self, component: Dict[str, Any], component_type: ComponentType, 
                                        selected_components: Dict[ComponentType, Dict[str, Any]]) -> tuple[bool, List[str]]:
        """Строгая проверка совместимости компонента со всеми выбранными компонентами"""
        compatibility_issues = []
        
        cpu = selected_components.get(ComponentType.CPU)
        motherboard = selected_components.get(ComponentType.MOTHERBOARD)
        case = selected_components.get(ComponentType.CASE)
        cooler = selected_components.get(ComponentType.COOLER)
        gpu = selected_components.get(ComponentType.GPU)
        
        if component_type == ComponentType.MOTHERBOARD:
            # Проверка совместимости с CPU
            if cpu:
                cpu_socket = cpu.get('socket', '')
                mb_socket = component.get('socket', '')
                is_compatible, reason = self.compatibility_matrix.check_socket_compatibility(cpu_socket, mb_socket)
                if not is_compatible:
                    compatibility_issues.append(f"CPU: {reason}")
            
            # Проверка совместимости с корпусом
            if case:
                mb_ff = component.get('form_factor', '')
                case_ff = case.get('form_factor', '')
                is_compatible, reason = self.compatibility_matrix.check_motherboard_case_compatibility(mb_ff, case_ff)
                if not is_compatible:
                    compatibility_issues.append(f"Корпус: {reason}")
        
        elif component_type == ComponentType.RAM:
            # Проверка совместимости с материнской платой (приоритет)
            if motherboard:
                ram_type = self.compatibility_matrix.get_ram_type(component.get('model', ''), component.get('type', ''))
                mb_ram_type = motherboard.get('ram_type', '')
                is_compatible, reason = self.compatibility_matrix.check_ram_compatibility_with_motherboard(ram_type, mb_ram_type)
                if not is_compatible:
                    compatibility_issues.append(f"Материнская плата: {reason}")
            
            # Проверка совместимости с CPU (дополнительная)
            elif cpu:
                cpu_socket = cpu.get('socket', '')
                ram_type = self.compatibility_matrix.get_ram_type(component.get('model', ''), component.get('type', ''))
                is_compatible, reason = self.compatibility_matrix.check_ram_compatibility(cpu_socket, ram_type)
                if not is_compatible:
                    compatibility_issues.append(f"CPU: {reason}")
        
        elif component_type == ComponentType.COOLER:
            # Проверка поддержки сокета
            if cpu:
                cpu_socket = cpu.get('socket', '')
                cooler_sockets = component.get('supported_sockets', '')
                is_compatible, reason = self.compatibility_matrix.check_cooler_socket_support(cooler_sockets, cpu_socket)
                if not is_compatible:
                    compatibility_issues.append(f"Сокет: {reason}")
            
            # Проверка высоты в корпусе
            if case:
                cooler_height = self.compatibility_matrix._extract_number(component.get('height_mm', 0))
                case_max_height = self.compatibility_matrix._extract_number(case.get('max_cpu_cooler_height_mm', 0))
                is_compatible, reason = self.compatibility_matrix.check_cooler_height_compatibility(cooler_height, case_max_height)
                if not is_compatible:
                    compatibility_issues.append(f"Корпус: {reason}")
        
        elif component_type == ComponentType.GPU:
            # Проверка длины в корпусе
            if case:
                gpu_model = component.get('model', '')
                case_max_length = self.compatibility_matrix._extract_number(case.get('max_gpu_length_mm', 0))
                is_compatible, reason = self.compatibility_matrix.check_gpu_length_compatibility(gpu_model, case_max_length)
                if not is_compatible:
                    compatibility_issues.append(f"Корпус: {reason}")
        
        elif component_type == ComponentType.PSU:
            # Проверка мощности
            # Создаем временную сборку для расчета мощности
            temp_components = selected_components.copy()
            temp_components[ComponentType.PSU] = component
            
            power_info = self.power_calculator.calculate_total_power(temp_components)
            total_power = power_info['total_power']
            psu_wattage = self.compatibility_matrix._extract_number(component.get('wattage', 0))
            
            is_compatible, reason = self.compatibility_matrix.check_psu_power_compatibility(total_power, int(psu_wattage))
            if not is_compatible:
                compatibility_issues.append(f"Мощность: {reason}")
        
        elif component_type == ComponentType.CASE:
            # Проверка совместимости с материнской платой
            if motherboard:
                mb_ff = motherboard.get('form_factor', '')
                case_ff = component.get('form_factor', '')
                is_compatible, reason = self.compatibility_matrix.check_motherboard_case_compatibility(mb_ff, case_ff)
                if not is_compatible:
                    compatibility_issues.append(f"Материнская плата: {reason}")
            
            # Проверка размещения кулера
            if cooler:
                cooler_height = self.compatibility_matrix._extract_number(cooler.get('height_mm', 0))
                case_max_height = self.compatibility_matrix._extract_number(component.get('max_cpu_cooler_height_mm', 0))
                is_compatible, reason = self.compatibility_matrix.check_cooler_height_compatibility(cooler_height, case_max_height)
                if not is_compatible:
                    compatibility_issues.append(f"Кулер: {reason}")
            
            # Проверка размещения видеокарты
            if gpu:
                gpu_model = gpu.get('model', '')
                case_max_length = self.compatibility_matrix._extract_number(component.get('max_gpu_length_mm', 0))
                is_compatible, reason = self.compatibility_matrix.check_gpu_length_compatibility(gpu_model, case_max_length)
                if not is_compatible:
                    compatibility_issues.append(f"Видеокарта: {reason}")
        
        # Возвращаем True, если нет проблем совместимости
        return len(compatibility_issues) == 0, compatibility_issues
    
    def filter_components_strict(self, components: List[Dict[str, Any]], component_type: ComponentType, 
                                selected_components: Dict[ComponentType, Dict[str, Any]], 
                                show_compatible_only: bool = False) -> tuple[List[Dict[str, Any]], FilterResult]:
        """Строгая фильтрация компонентов по совместимости"""
        if not show_compatible_only:
            return components, FilterResult(
                total_items=len(components),
                filtered_items=len(components),
                filter_applied=False,
                filter_reason="Фильтрация отключена"
            )
        
        compatible_components = []
        total_count = len(components)
        
        for component in components:
            is_compatible, issues = self.is_component_strictly_compatible(
                component, component_type, selected_components
            )
            
            if is_compatible:
                compatible_components.append(component)
            else:
                # Добавляем информацию о проблемах совместимости
                component['_compatibility_issues'] = issues
        
        filter_reason = f"Показаны только совместимые компоненты"
        if len(selected_components) == 0:
            filter_reason = "Не выбрано ни одного компонента для проверки совместимости"
        
        return compatible_components, FilterResult(
            total_items=total_count,
            filtered_items=len(compatible_components),
            filter_applied=True,
            filter_reason=filter_reason
        )

class CSVDataLoader:
    """Загрузчик данных из CSV файлов с исправлением порядка колонок"""
    
    def __init__(self):
        self.data_cache: Dict[ComponentType, List[Dict[str, Any]]] = {}
        self.csv_columns: Dict[ComponentType, List[str]] = {}
        
    def load_csv_file(self, file_path: str) -> List[Dict[str, Any]]:
        """Загрузка данных из CSV файла"""
        if not os.path.exists(file_path):
            return []
        
        try:
            with open(file_path, 'r', encoding='utf-8') as file:
                reader = csv.DictReader(file)
                data = list(reader)
                return data
        except Exception as e:
            messagebox.showerror("Ошибка", f"Не удалось загрузить {file_path}: {str(e)}")
            return []
    
    def auto_load_csv_files(self) -> Dict[str, int]:
        """Автоматическая загрузка CSV файлов из директории"""
        file_patterns = {
            ComponentType.CPU: ['processors', 'cpu'],
            ComponentType.MOTHERBOARD: ['motherboards', 'motherboard', 'mb'],
            ComponentType.RAM: ['ram', 'memory'],
            ComponentType.GPU: ['gpus', 'gpu', 'graphics', 'videocard'],
            ComponentType.COOLER: ['coolers', 'cooler', 'cooling'],
            ComponentType.PSU: ['psu', 'power'],
            ComponentType.CASE: ['cases', 'case', 'chassis'],
            ComponentType.STORAGE: ['storage', 'ssd', 'hdd', 'drives']
        }
        
        loaded_files = {}
        
        # Поиск CSV файлов в текущей директории и поддиректориях
        for root_path, dirs, files in os.walk('.'):
            for file in files:
                if file.endswith('.csv'):
                    file_path = os.path.join(root_path, file)
                    filename_lower = file.lower()
                    
                    # Определение типа компонента
                    for component_type, patterns in file_patterns.items():
                        if any(pattern in filename_lower for pattern in patterns):
                            data = self.load_csv_file(file_path)
                            if data:
                                self.data_cache[component_type] = data
                                # Сохраняем все колонки из CSV с исправлениями
                                if data:
                                    columns = list(data[0].keys())
                                    self.csv_columns[component_type] = self._fix_column_order(component_type, columns)
                                loaded_files[file] = len(data)
                                print(f"Загружен {file}: {len(data)} записей")
                            break
        
        return loaded_files
    
    def _fix_column_order(self, component_type: ComponentType, columns: List[str]) -> List[str]:
        """Исправление порядка колонок для известных проблем"""
        if component_type == ComponentType.RAM:
            # Исправляем неправильный порядок в заголовке RAM CSV
            # Реальный порядок данных: voltage, timings, modules, rgb_lighting, warranty_years
            # В заголовке: rgb_lighting, warranty_years, voltage, timings, modules
            if len(columns) >= 15 and 'voltage' in columns and 'timings' in columns:
                fixed_columns = columns[:10]  # model до price_range
                fixed_columns.extend(['voltage', 'timings', 'modules', 'rgb_lighting', 'warranty_years'])
                return fixed_columns
        
        return columns
    
    def get_component_data(self, component_type: ComponentType) -> List[Dict[str, Any]]:
        """Получение данных компонента с исправлением структуры"""
        raw_data = self.data_cache.get(component_type, [])
        
        # Исправляем данные для RAM если нужно
        if component_type == ComponentType.RAM and raw_data:
            corrected_data = []
            for row in raw_data:
                if len(row) >= 15:
                    # Исправляем порядок полей согласно реальным данным
                    corrected_row = {}
                    keys = list(row.keys())
                    values = list(row.values())
                    
                    # Первые 10 полей правильные
                    for i in range(10):
                        if i < len(keys):
                            corrected_row[keys[i]] = values[i]
                    
                    # Исправляем порядок последних 5 полей
                    if len(values) >= 15:
                        corrected_row['voltage'] = values[10]  # было rgb_lighting
                        corrected_row['timings'] = values[11] # было warranty_years
                        corrected_row['modules'] = values[12] # было voltage
                        corrected_row['rgb_lighting'] = values[13] # было timings
                        corrected_row['warranty_years'] = values[14] # было modules
                    
                    corrected_data.append(corrected_row)
            return corrected_data
        
        return raw_data
    
    def get_component_columns(self, component_type: ComponentType) -> List[str]:
        """Получение колонок для компонента из CSV"""
        columns = self.csv_columns.get(component_type, [])
        
        # Для кулеров убираем price_range если есть
        if component_type == ComponentType.COOLER and 'price_range' in columns:
            return [col for col in columns if col != 'price_range']
        
        return columns

class ModernTheme:
    """Современная тема оформления"""
    
    def __init__(self):
        self.colors = {
            'bg': '#f0f0f0',
            'card_bg': '#ffffff',
            'accent': '#0078d4',
            'accent_hover': '#106ebe',
            'text': '#323130',
            'text_secondary': '#605e5c',
            'border': '#d1d1d1',
            'success': '#107c10',
            'warning': '#ff8c00',
            'error': '#d13438'
        }
    
    def setup_styles(self, root):
        """Настройка стилей для приложения"""
        style = ttk.Style()
        
        # Основные стили
        style.configure('Title.TLabel', font=('Segoe UI', 18, 'bold'), foreground=self.colors['text'])
        style.configure('Heading.TLabel', font=('Segoe UI', 14, 'bold'), foreground=self.colors['text'])
        style.configure('Subtitle.TLabel', font=('Segoe UI', 10), foreground=self.colors['text_secondary'])
        
        # Стили для кнопок
        style.configure('Accent.TButton', font=('Segoe UI', 10, 'bold'))
        style.configure('Success.TButton', font=('Segoe UI', 10, 'bold'))
        style.configure('Warning.TButton', font=('Segoe UI', 10, 'bold'))
        
        # Стили для карточек
        style.configure('Card.TFrame', relief='solid', borderwidth=1)
        
        # Стиль для Treeview
        style.configure('Modern.Treeview',
                       background='white',
                       foreground=self.colors['text'],
                       rowheight=25,
                       fieldbackground='white')
        
        style.configure('Modern.Treeview.Heading',
                       background=self.colors['bg'],
                       foreground=self.colors['text'],
                       font=('Segoe UI', 9, 'bold'))
        
        # Стиль для выделенных строк
        style.map('Modern.Treeview',
                 background=[('selected', self.colors['accent'])],
                 foreground=[('selected', 'white')])
        
        root.configure(bg=self.colors['bg'])

class PCBuilderApp:
    """Главное приложение сборщика ПК"""
    
    def __init__(self):
        self.root = tk.Tk()
        self.root.title("PC Builder - Конфигуратор ПК")
        self.root.geometry("1400x900")
        self.root.state('zoomed')  # Развернуть на весь экран в Windows
        
        # Инициализация компонентов
        self.theme = ModernTheme()
        self.theme.setup_styles(self.root)
        
        self.data_loader = CSVDataLoader()
        self.compatibility_matrix = StrictCompatibilityMatrix()
        self.power_calculator = PowerCalculator()
        self.filter_engine = StrictFilterEngine(self.compatibility_matrix, self.power_calculator)
        
        # Выбранные компоненты
        self.selected_components: Dict[ComponentType, Dict[str, Any]] = {}
        
        # Переменные поиска
        self.search_vars: Dict[ComponentType, tk.StringVar] = {}
        
        # Создание интерфейса
        self.setup_ui()
        
        # Автозагрузка CSV файлов
        loaded_files = self.data_loader.auto_load_csv_files()
        if loaded_files:
            print(f"Автозагружены файлы: {loaded_files}")
            # Обновляем все вкладки
            for component_type in ComponentType:
                self.update_component_list(component_type)
        else:
            messagebox.showinfo("Информация", 
                              "CSV файлы не найдены в текущей директории.\n"
                              "Поместите CSV файлы рядом с программой для автозагрузки.")
    
    def setup_ui(self):
        """Создание пользовательского интерфейса"""
        # Основной контейнер
        main_container = ttk.Frame(self.root)
        main_container.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)
        
        # Заголовок приложения
        header_frame = ttk.Frame(main_container)
        header_frame.pack(fill=tk.X, pady=(0, 15))
        
        title_label = ttk.Label(header_frame, text="Конфигуратор ПК", style='Title.TLabel')
        title_label.pack(side=tk.LEFT)
        
        # Создание вкладок
        self.notebook = ttk.Notebook(main_container)
        self.notebook.pack(fill=tk.BOTH, expand=True)
        
        # Конфигурация вкладок компонентов
        component_configs = [
            (ComponentType.CPU, "🔧 Процессоры", self.get_cpu_columns()),
            (ComponentType.MOTHERBOARD, "🏠 Мат. платы", self.get_motherboard_columns()),
            (ComponentType.RAM, "💾 Память", self.get_ram_columns()),
            (ComponentType.GPU, "🎮 Видеокарты", self.get_gpu_columns()),
            (ComponentType.COOLER, "❄️ Кулеры", self.get_cooler_columns()),
            (ComponentType.PSU, "⚡ БП", self.get_psu_columns()),
            (ComponentType.CASE, "📦 Корпуса", self.get_case_columns()),
            (ComponentType.STORAGE, "💿 Накопители", self.get_storage_columns()),
        ]
        
        for component_type, tab_name, columns in component_configs:
            self.create_component_tab(component_type, tab_name, columns)
    
    def get_cpu_columns(self):
        """Получение всех колонок для процессоров из CSV"""
        csv_columns = self.data_loader.get_component_columns(ComponentType.CPU)
        if csv_columns:
            return csv_columns
        # Fallback к базовому набору
        return ["model", "socket", "ram_support", "max_ram_freq_ddr4", "max_ram_freq_ddr5", "base_freq_ghz", "boost_freq_ghz", "tdp_w", "tier", "cores", "threads", "cache_mb", "integrated_graphics", "architecture"]
    
    def get_motherboard_columns(self):
        """Получение всех колонок для материнских плат из CSV"""
        csv_columns = self.data_loader.get_component_columns(ComponentType.MOTHERBOARD)
        if csv_columns:
            return csv_columns
        # Fallback к базовому набору
        return ["model", "socket", "ram_type", "chipset", "form_factor", "max_ram_freq", "tier", "features", "wifi", "bluetooth", "ethernet", "usb_ports", "expansion_slots", "audio_codec", "warranty_years"]
    
    def get_ram_columns(self):
        """Получение всех колонок для памяти из CSV"""
        csv_columns = self.data_loader.get_component_columns(ComponentType.RAM)
        if csv_columns:
            return csv_columns
        # Fallback к базовому набору (исправленный порядок)
        return ["model", "brand", "type", "volume_gb", "xmp_frequency_mhz", "cl", "radiator", "memory_chips", "tier", "price_range", "voltage", "timings", "modules", "rgb_lighting", "warranty_years"]
    
    def get_gpu_columns(self):
        """Получение всех колонок для видеокарт из CSV"""
        csv_columns = self.data_loader.get_component_columns(ComponentType.GPU)
        if csv_columns:
            return csv_columns
        # Fallback к базовому набору
        return ["model", "brand", "chip_series", "vram_gb", "vram_type", "memory_freq_mhz", "tdp_w", "length_mm", "weight_g", "tier", "features", "cooling_type", "power_connectors", "boost_clock_mhz", "memory_bus_width", "ray_tracing", "dlss_fsr"]
    
    def get_cooler_columns(self):
        """Получение всех колонок для кулеров из CSV"""
        csv_columns = self.data_loader.get_component_columns(ComponentType.COOLER)
        if csv_columns:
            return csv_columns
        # Fallback к базовому набору (без price_range)
        return ["model", "brand", "type", "supported_sockets", "max_tdp_w", "height_mm", "tier", "noise_level_db", "rgb_lighting", "warranty_years", "fan_speed_rpm", "mounting_system"]
    
    def get_psu_columns(self):
        """Получение всех колонок для БП из CSV"""
        csv_columns = self.data_loader.get_component_columns(ComponentType.PSU)
        if csv_columns:
            return csv_columns
        # Fallback к базовому набору
        return ["model", "brand", "wattage", "efficiency", "form_factor", "tier", "modular", "cables_included", "warranty_years", "80plus_cert", "active_pfc", "ocp_protection", "ovp_protection", "fan_size_mm", "fan_type"]
    
    def get_case_columns(self):
        """Получение всех колонок для корпусов из CSV"""
        csv_columns = self.data_loader.get_component_columns(ComponentType.CASE)
        if csv_columns:
            return csv_columns
        # Fallback к базовому набору
        return ["model", "brand", "form_factor", "max_gpu_length_mm", "max_cpu_cooler_height_mm", "liquid_cooling_support", "front_fans", "top_fans", "rear_fans", "side_panel", "tier", "features", "price_range", "weight_kg", "psu_form_factor", "drive_bays", "front_io", "cable_management", "dust_filters"]
    
    def get_storage_columns(self):
        """Получение всех колонок для накопителей из CSV"""
        csv_columns = self.data_loader.get_component_columns(ComponentType.STORAGE)
        if csv_columns:
            return csv_columns
        # Fallback к базовому набору
        return ["model", "brand", "type", "capacity_gb", "interface", "form_factor", "read_speed_mbps", "write_speed_mbps", "has_heatsink", "tier", "warranty_years", "price_range", "cache_mb", "rpm", "power_consumption_w"]
    
    def create_component_tab(self, component_type: ComponentType, tab_name: str, columns: List[str]):
        """Создание вкладки для конкретного типа компонента - ТОЛЬКО GRID"""
        # Создаем фрейм для вкладки
        tab_frame = ttk.Frame(self.notebook)
        self.notebook.add(tab_frame, text=tab_name)
        
        # Настраиваем сетку для растягивания
        tab_frame.grid_rowconfigure(2, weight=1)  # Строка с деревом растягивается
        tab_frame.grid_columnconfigure(0, weight=1)  # Колонка растягивается
        
        # Панель управления
        control_frame = ttk.Frame(tab_frame, style='Card.TFrame')
        control_frame.grid(row=0, column=0, sticky="ew", padx=5, pady=5)
        control_frame.grid_columnconfigure(1, weight=1)
        
        # Поиск
        search_frame = ttk.Frame(control_frame)
        search_frame.grid(row=0, column=0, sticky="w", padx=10, pady=10)
        search_frame.grid_columnconfigure(1, weight=1)
        
        ttk.Label(search_frame, text="Поиск:").grid(row=0, column=0, padx=(0, 5))
        self.search_vars[component_type] = tk.StringVar()
        search_entry = ttk.Entry(search_frame, textvariable=self.search_vars[component_type])
        search_entry.grid(row=0, column=1, sticky="ew")
        
        # Привязываем поиск
        self.search_vars[component_type].trace('w', lambda *args: self.update_component_list(component_type))
        
        # Специальная кнопка для БП
        if component_type == ComponentType.PSU:
            psu_filter_button = ttk.Button(
                control_frame,
                text="Показать рекомендуемые БП",
                style='Warning.TButton',
                command=self.show_recommended_psu
            )
            psu_filter_button.grid(row=0, column=2, padx=10, pady=10)
        
        # Информационная панель
        info_frame = ttk.Frame(tab_frame)
        info_frame.grid(row=1, column=0, sticky="ew", padx=5, pady=(0, 5))
        
        info_label = ttk.Label(info_frame, text="", style='Subtitle.TLabel')
        info_label.grid(row=0, column=0, sticky="w")
        
        # Treeview для списка компонентов
        tree_frame = ttk.Frame(tab_frame)
        tree_frame.grid(row=2, column=0, sticky="nsew", padx=5, pady=5)
        tree_frame.grid_rowconfigure(0, weight=1)
        tree_frame.grid_columnconfigure(0, weight=1)
        
        # Создание Treeview
        tree = ttk.Treeview(tree_frame, columns=columns, show='headings', style='Modern.Treeview')
        tree.grid(row=0, column=0, sticky="nsew")
        
        # Настройка заголовков и колонок
        for col in columns:
            tree.heading(col, text=self.format_column_name(col))
            # Устанавливаем ширину колонок в зависимости от типа
            if col in ['model']:
                tree.column(col, width=250, anchor='w')
            elif col in ['features', 'supported_sockets', 'timings', 'cables_included', 'expansion_slots']:
                tree.column(col, width=200, anchor='w')
            elif col in ['brand', 'socket', 'type', 'chipset', 'form_factor']:
                tree.column(col, width=120, anchor='center')
            else:
                tree.column(col, width=100, anchor='center')
        
        # Скроллбары
        v_scrollbar = ttk.Scrollbar(tree_frame, orient="vertical", command=tree.yview)
        v_scrollbar.grid(row=0, column=1, sticky="ns")
        tree.configure(yscrollcommand=v_scrollbar.set)
        
        h_scrollbar = ttk.Scrollbar(tree_frame, orient="horizontal", command=tree.xview)
        h_scrollbar.grid(row=1, column=0, sticky="ew")
        tree.configure(xscrollcommand=h_scrollbar.set)
        
        # Привязываем выбор одним кликом
        tree.bind('<ButtonRelease-1>', lambda event: self.on_tree_click(event, component_type, tree))
        
        # Сохраняем ссылки
        setattr(self, f'{component_type.value}_tree', tree)
        setattr(self, f'{component_type.value}_info', info_label)
        
        # Создаем вкладку итоговой сборки только один раз (для последнего компонента)
        if component_type == ComponentType.STORAGE:
            self.create_summary_tab()
    
    def on_tree_click(self, event, component_type: ComponentType, tree: ttk.Treeview):
        """Обработка клика по элементу в дереве"""
        selection = tree.selection()
        if selection:
            item = selection[0]
            self.select_component_by_item(component_type, tree, item)
    
    def select_component_by_item(self, component_type: ComponentType, tree: ttk.Treeview, item):
        """Выбор компонента по элементу дерева"""
        # Получаем значения строки
        values = tree.item(item, 'values')
        columns = tree['columns']
        
        if not values or not columns:
            return
        
        # Создаем словарь компонента из значений
        component = {}
        for i, col in enumerate(columns):
            if i < len(values):
                component[col] = values[i]
        
        # Получаем модель компонента
        model = component.get('model', 'Неизвестная модель')
        
        # Сохраняем выбранный компонент
        self.selected_components[component_type] = component
        
        # Обновляем итоговую сборку
        self.update_summary()
        
        # Обновляем списки для пересчета совместимости
        for comp_type in ComponentType:
            if comp_type != component_type:
                self.update_component_list(comp_type)
        
        print(f"Выбран {component_type.value}: {model}")
    
    def format_column_name(self, col: str) -> str:
        """Форматирование имени колонки для отображения"""
        translations = {
            'model': 'Модель',
            'brand': 'Бренд',
            'socket': 'Сокет',
            'cores': 'Ядра',
            'threads': 'Потоки',
            'base_freq_ghz': 'Базовая частота',
            'boost_freq_ghz': 'Макс частота',
            'tdp_w': 'TDP (Вт)',
            'tier': 'Класс',
            'ram_type': 'Тип RAM',
            'chipset': 'Чипсет',
            'form_factor': 'Форм-фактор',
            'features': 'Особенности',
            'volume_gb': 'Объем (ГБ)',
            'xmp_frequency_mhz': 'XMP частота',
            'cl': 'CL',
            'chip_series': 'Серия чипа',
            'vram_gb': 'VRAM (ГБ)',
            'vram_type': 'Тип VRAM',
            'supported_sockets': 'Поддерживаемые сокеты',
            'max_tdp_w': 'Макс TDP',
            'height_mm': 'Высота (мм)',
            'wattage': 'Мощность (Вт)',
            'efficiency': 'Эффективность',
            'modular': 'Модульность',
            'max_gpu_length_mm': 'Макс длина GPU',
            'max_cpu_cooler_height_mm': 'Макс высота кулера',
            'capacity_gb': 'Объем (ГБ)',
            'interface': 'Интерфейс',
            'read_speed_mbps': 'Чтение (МБ/с)',
            'write_speed_mbps': 'Запись (МБ/с)',
            'has_heatsink': 'Радиатор',
            'price_range': 'Цена',
            'warranty_years': 'Гарантия',
            'rgb_lighting': 'RGB',
            'radiator': 'Радиатор',
            'memory_chips': 'Чипы памяти',
            'voltage': 'Напряжение',
            'timings': 'Тайминги',
            'modules': 'Модули',
            'memory_freq_mhz': 'Частота памяти',
            'length_mm': 'Длина (мм)',
            'weight_g': 'Вес (г)',
            'cooling_type': 'Охлаждение',
            'power_connectors': 'Питание',
            'boost_clock_mhz': 'Boost Clock',
            'memory_bus_width': 'Шина памяти',
            'ray_tracing': 'RT',
            'dlss_fsr': 'DLSS/FSR',
            'type': 'Тип',
            'noise_level_db': 'Шум (дБ)',
            'fan_speed_rpm': 'Скорость вент.',
            'mounting_system': 'Крепление',
            '80plus_cert': '80+ сертификат',
            'cables_included': 'Кабели',
            'active_pfc': 'Active PFC',
            'ocp_protection': 'OCP',
            'ovp_protection': 'OVP',
            'fan_size_mm': 'Размер вент.',
            'fan_type': 'Тип вент.',
            'liquid_cooling_support': 'Поддержка СВО',
            'front_fans': 'Передние вент.',
            'top_fans': 'Верхние вент.',
            'rear_fans': 'Задние вент.',
            'side_panel': 'Боковая панель',
            'weight_kg': 'Вес (кг)',
            'psu_form_factor': 'Форм-фактор БП',
            'drive_bays': 'Отсеки дисков',
            'front_io': 'Передние разъемы',
            'cable_management': 'Прокладка кабелей',
            'dust_filters': 'Пылевые фильтры',
            'cache_mb': 'Кэш (МБ)',
            'rpm': 'Обороты',
            'power_consumption_w': 'Потребление (Вт)',
            'ram_support': 'Поддержка RAM',
            'max_ram_freq_ddr4': 'Частота DDR4',
            'max_ram_freq_ddr5': 'Частота DDR5',
            'integrated_graphics': 'Интегр. графика',
            'architecture': 'Архитектура',
            'max_ram_freq': 'Макс частота RAM',
            'wifi': 'WiFi',
            'bluetooth': 'Bluetooth',
            'ethernet': 'Ethernet',
            'usb_ports': 'USB порты',
            'expansion_slots': 'Слоты расширения',
            'audio_codec': 'Аудио кодек'
        }
        
        return translations.get(col, col.replace('_', ' ').title())
    
    def show_recommended_psu(self):
        """Отображение рекомендуемых БП"""
        if not hasattr(self, 'psu_tree'):
            messagebox.showwarning("Предупреждение", "Вкладка БП не инициализирована")
            return
        
        # Рассчитываем мощность системы
        power_info = self.power_calculator.calculate_total_power(self.selected_components)
        total_power = power_info['total_power']
        recommended_psu_power = power_info['recommended_psu']
        
        if total_power <= 0:
            messagebox.showinfo("Информация", "Выберите компоненты для расчета рекомендуемой мощности БП")
            return
        
        # Получаем список всех БП
        all_psu = self.data_loader.get_component_data(ComponentType.PSU)
        if not all_psu:
            messagebox.showwarning("Предупреждение", "Данные БП не загружены")
            return
        
        # Фильтруем подходящие БП
        compatible_psu = self.power_calculator.filter_compatible_psu(all_psu, recommended_psu_power)
        
        tree = self.psu_tree
        
        # Очищаем дерево
        for item in tree.get_children():
            tree.delete(item)
        
        # Заполняем отфильтрованными БП
        columns = tree['columns']
        for psu in compatible_psu:
            values = []
            for col in columns:
                value = psu.get(col, "")
                if isinstance(value, str):
                    # Форматируем булевые значения
                    if value.lower() in ['yes', 'true', '1']:
                        value = 'Да'
                    elif value.lower() in ['no', 'false', '0']:
                        value = 'Нет'
                elif value == "":
                    value = '-'
                values.append(str(value))
            tree.insert("", "end", values=values)
        
        # Обновляем информацию
        psu_info = getattr(self, f'{ComponentType.PSU.value}_info')
        psu_info.config(text=f"Рекомендуемые БП (≥{recommended_psu_power}Вт): {len(compatible_psu)} из {len(all_psu)}")
    
    def create_summary_tab(self):
        """Создание вкладки итоговой сборки"""
        # Создаем фрейм для итоговой сборки
        summary_frame = ttk.Frame(self.notebook)
        self.notebook.add(summary_frame, text="📋 Итоговая сборка")
        
        # Настройка сетки
        summary_frame.grid_rowconfigure(1, weight=1)
        summary_frame.grid_columnconfigure(0, weight=2)
        summary_frame.grid_columnconfigure(1, weight=1)
        
        # Заголовок
        title_label = ttk.Label(summary_frame, text="Выбранная конфигурация", style='Title.TLabel')
        title_label.grid(row=0, column=0, columnspan=2, pady=20)
        
        # Левая часть - список компонентов
        left_frame = ttk.Frame(summary_frame, style='Card.TFrame')
        left_frame.grid(row=1, column=0, sticky="nsew", padx=(10, 5), pady=10)
        left_frame.grid_rowconfigure(0, weight=1)
        left_frame.grid_columnconfigure(0, weight=1)
        
        # Treeview для итоговой сборки
        self.summary_tree = ttk.Treeview(
            left_frame,
            columns=["type", "component", "compatibility"],
            show='headings',
            style='Modern.Treeview'
        )
        self.summary_tree.grid(row=0, column=0, sticky="nsew", padx=10, pady=10)
        
        # Настройка колонок
        self.summary_tree.heading("type", text="Тип компонента")
        self.summary_tree.heading("component", text="Выбранный компонент")
        self.summary_tree.heading("compatibility", text="Совместимость")
        
        self.summary_tree.column("type", width=150)
        self.summary_tree.column("component", width=300)
        self.summary_tree.column("compatibility", width=150)
        
        # Правая часть - расчет мощности и кнопки
        right_frame = ttk.Frame(summary_frame, style='Card.TFrame')
        right_frame.grid(row=1, column=1, sticky="nsew", padx=(5, 10), pady=10)
        
        # Заголовок расчета мощности
        power_label = ttk.Label(right_frame, text="Расчет энергопотребления", style='Heading.TLabel')
        power_label.grid(row=0, column=0, columnspan=2, pady=(10, 15))
        
        # Текстовое поле для вывода расчета мощности
        calc_frame = ttk.Frame(right_frame)
        calc_frame.grid(row=1, column=0, sticky="nsew", padx=10, pady=(0, 10))
        calc_frame.grid_rowconfigure(0, weight=1)
        calc_frame.grid_columnconfigure(0, weight=1)
        
        self.power_text = tk.Text(calc_frame, height=15, width=40, font=('Consolas', 10))
        self.power_text.grid(row=0, column=0, sticky="nsew")
        
        # Скроллбар для текста
        power_scrollbar = ttk.Scrollbar(calc_frame, orient="vertical", command=self.power_text.yview)
        power_scrollbar.grid(row=0, column=1, sticky="ns")
        self.power_text.configure(yscrollcommand=power_scrollbar.set)
        
        # Панель с кнопками
        button_frame = ttk.Frame(summary_frame)
        button_frame.grid(row=2, column=0, columnspan=2, pady=20)
        
        # Кнопки
        ttk.Button(
            button_frame,
            text="Экспорт в .txt",
            style='Success.TButton',
            command=self.export_build
        ).pack(side=tk.LEFT, padx=5)
        
        ttk.Button(
            button_frame,
            text="Сброс сборки",
            style='Warning.TButton',
            command=self.reset_build
        ).pack(side=tk.LEFT, padx=5)
        
        # Настройка растягивания для правой части
        right_frame.grid_rowconfigure(1, weight=1)
        right_frame.grid_columnconfigure(0, weight=1)
    
    def update_component_list(self, component_type: ComponentType):
        """Обновление списка компонентов для данного типа"""
        tree = getattr(self, f'{component_type.value}_tree', None)
        info_label = getattr(self, f'{component_type.value}_info', None)
        
        if not tree or not info_label:
            return
        
        # Очищаем дерево
        for item in tree.get_children():
            tree.delete(item)
        
        # Получаем все компоненты данного типа
        components = self.data_loader.get_component_data(component_type)
        if not components:
            info_label.config(text="Данные не загружены")
            return
        
        # Применяем поиск
        search_term = self.search_vars.get(component_type, tk.StringVar()).get().lower()
        if search_term:
            components = [comp for comp in components 
                         if search_term in str(comp.get('model', '')).lower() or
                            search_term in str(comp.get('brand', '')).lower()]
        
        # Фильтрация по совместимости (если есть выбранные компоненты)
        show_compatible = len(self.selected_components) > 0
        filtered_components, filter_result = self.filter_engine.filter_components_strict(
            components, component_type, self.selected_components, show_compatible
        )
        
        # Заполняем дерево
        columns = tree['columns']
        for component in filtered_components:
            values = []
            for col in columns:
                value = component.get(col, "")
                # Форматируем булевые значения
                if isinstance(value, str):
                    if value.lower() in ['yes', 'true', '1']:
                        value = 'Да'
                    elif value.lower() in ['no', 'false', '0']:
                        value = 'Нет'
                elif value == "":
                    value = '-'
                values.append(str(value))
            tree.insert("", "end", values=values)
        
        # Обновляем информацию
        info_text = f"Показано: {len(filtered_components)}"
        if filter_result.filter_applied:
            info_text += f" из {filter_result.total_items}"
        if search_term:
            info_text += f" | Поиск: '{search_term}'"
        
        info_label.config(text=info_text)
    
    def update_summary(self):
        """Обновление итоговой сборки"""
        if not hasattr(self, 'summary_tree'):
            return
        
        # Очищаем дерево
        for item in self.summary_tree.get_children():
            self.summary_tree.delete(item)
        
        # Названия типов компонентов
        component_names = {
            ComponentType.CPU: "Процессор",
            ComponentType.MOTHERBOARD: "Материнская плата",
            ComponentType.RAM: "Оперативная память", 
            ComponentType.GPU: "Видеокарта",
            ComponentType.COOLER: "Кулер",
            ComponentType.PSU: "Блок питания",
            ComponentType.CASE: "Корпус",
            ComponentType.STORAGE: "Накопитель"
        }
        
        # Добавляем выбранные компоненты
        for component_type, name in component_names.items():
            if component_type in self.selected_components:
                component = self.selected_components[component_type]
                model = component.get('model', 'Не указано')
                
                # Проверяем совместимость
                is_compatible, issues = self.filter_engine.is_component_strictly_compatible(
                    component, component_type, self.selected_components
                )
                
                compatibility_status = "✅ Совместим" if is_compatible else "❌ Проблемы"
                
                self.summary_tree.insert("", "end", values=[name, model, compatibility_status])
            else:
                self.summary_tree.insert("", "end", values=[name, "Не выбрано", "-"])
        
        # Обновляем расчет мощности
        self.update_power_calculation()
    
    def update_power_calculation(self):
        """Обновление расчета энергопотребления"""
        if not hasattr(self, 'power_text'):
            return
        
        self.power_text.delete(1.0, tk.END)
        
        if not self.selected_components:
            self.power_text.insert(tk.END, "Выберите компоненты для расчета энергопотребления")
            return
        
        # Рассчитываем мощность
        power_info = self.power_calculator.calculate_total_power(self.selected_components)
        
        # Форматируем вывод
        output = "РАСЧЕТ ЭНЕРГОПОТРЕБЛЕНИЯ\n"
        output += "=" * 30 + "\n\n"
        
        # Детальный расчет по компонентам
        output += "Потребление по компонентам:\n"
        output += "-" * 25 + "\n"
        
        for component, power in power_info['breakdown'].items():
            output += f"{component:20s}: {power:3.0f} Вт\n"
        
        output += "-" * 25 + "\n"
        output += f"{'ИТОГО':20s}: {power_info['total_power']:3d} Вт\n\n"
        
        output += f"Рекомендуемая мощность БП: {power_info['recommended_psu']} Вт\n"
        output += "(с запасом 100 Вт)\n\n"
        
        # Проверяем выбранный БП
        selected_psu = self.selected_components.get(ComponentType.PSU)
        if selected_psu:
            psu_wattage = self.power_calculator._extract_number(selected_psu.get('wattage', 0))
            if psu_wattage > 0:
                output += f"Выбранный БП: {psu_wattage} Вт\n"
                
                if psu_wattage >= power_info['recommended_psu']:
                    efficiency = (power_info['total_power'] / psu_wattage) * 100
                    output += f"✅ БП подходит (загрузка ~{efficiency:.1f}%)\n"
                else:
                    deficit = power_info['recommended_psu'] - psu_wattage
                    output += f"❌ БП недостаточной мощности\n"
                    output += f"Не хватает: {deficit} Вт\n"
        
        self.power_text.insert(tk.END, output)
    
    def export_build(self):
        """Экспорт сборки в текстовый файл"""
        if not self.selected_components:
            messagebox.showwarning("Предупреждение", "Нет выбранных компонентов для экспорта")
            return
        
        # Диалог сохранения файла
        file_path = filedialog.asksaveasfilename(
            title="Сохранить конфигурацию ПК",
            defaultextension=".txt",
            filetypes=[("Текстовые файлы", "*.txt"), ("Все файлы", "*.*")]
        )
        
        if not file_path:
            return
        
        try:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write("КОНФИГУРАЦИЯ ПК\n")
                f.write("=" * 50 + "\n")
                f.write(f"Дата создания: {datetime.now().strftime('%d.%m.%Y %H:%M')}\n\n")
                
                # Компоненты
                component_names = {
                    ComponentType.CPU: "ПРОЦЕССОР",
                    ComponentType.MOTHERBOARD: "МАТЕРИНСКАЯ ПЛАТА",
                    ComponentType.RAM: "ОПЕРАТИВНАЯ ПАМЯТЬ",
                    ComponentType.GPU: "ВИДЕОКАРТА",
                    ComponentType.COOLER: "КУЛЕР",
                    ComponentType.PSU: "БЛОК ПИТАНИЯ",
                    ComponentType.CASE: "КОРПУС",
                    ComponentType.STORAGE: "НАКОПИТЕЛЬ"
                }
                
                for component_type, name in component_names.items():
                    f.write(f"{name}:\n")
                    if component_type in self.selected_components:
                        component = self.selected_components[component_type]
                        f.write(f"  Модель: {component.get('model', 'Не указано')}\n")
                        f.write(f"  Бренд: {component.get('brand', 'Не указано')}\n")
                        
                        # Дополнительные характеристики в зависимости от типа
                        if component_type == ComponentType.CPU:
                            f.write(f"  Сокет: {component.get('socket', 'Не указано')}\n")
                            f.write(f"  Ядра/Потоки: {component.get('cores', 'Не указано')}/{component.get('threads', 'Не указано')}\n")
                            f.write(f"  TDP: {component.get('tdp_w', 'Не указано')} Вт\n")
                        elif component_type == ComponentType.RAM:
                            f.write(f"  Объем: {component.get('volume_gb', 'Не указано')} ГБ\n")
                            f.write(f"  Тип: {component.get('type', 'Не указано')}\n")
                            f.write(f"  Частота: {component.get('xmp_frequency_mhz', 'Не указано')} МГц\n")
                        elif component_type == ComponentType.GPU:
                            f.write(f"  VRAM: {component.get('vram_gb', 'Не указано')} ГБ\n")
                            f.write(f"  TDP: {component.get('tdp_w', 'Не указано')} Вт\n")
                        elif component_type == ComponentType.PSU:
                            f.write(f"  Мощность: {component.get('wattage', 'Не указано')} Вт\n")
                            f.write(f"  Эффективность: {component.get('efficiency', 'Не указано')}\n")
                    else:
                        f.write("  Не выбрано\n")
                    f.write("\n")
                
                # Энергопотребление
                power_info = self.power_calculator.calculate_total_power(self.selected_components)
                f.write("ЭНЕРГОПОТРЕБЛЕНИЕ:\n")
                f.write("-" * 20 + "\n")
                for component, power in power_info['breakdown'].items():
                    f.write(f"{component}: {power} Вт\n")
                f.write(f"Итого: {power_info['total_power']} Вт\n")
                f.write(f"Рекомендуемая мощность БП: {power_info['recommended_psu']} Вт\n")
            
            messagebox.showinfo("Успех", f"Конфигурация сохранена в файл:\n{file_path}")
            
        except Exception as e:
            messagebox.showerror("Ошибка", f"Не удалось сохранить файл:\n{str(e)}")
    
    def reset_build(self):
        """Сброс всей сборки"""
        result = messagebox.askyesno("Подтверждение", "Вы уверены, что хотите сбросить всю сборку?")
        
        if result:
            self.selected_components.clear()
            
            # Обновляем все списки компонентов
            for component_type in ComponentType:
                self.update_component_list(component_type)
            
            # Обновляем итоговую сборку
            self.update_summary()
            
            messagebox.showinfo("Информация", "Сборка сброшена")
    
    def run(self):
        """Запуск приложения"""
        self.root.mainloop()

if __name__ == "__main__":
    app = PCBuilderApp()
    app.run()