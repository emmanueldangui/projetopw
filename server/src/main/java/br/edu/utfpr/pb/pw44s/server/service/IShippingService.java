package br.edu.utfpr.pb.pw44s.server.service;

import br.edu.utfpr.pb.pw44s.server.dto.ShippingDTO;

import java.math.BigDecimal;

public interface IShippingService {

    ShippingDTO calculate(String zipCode);

    BigDecimal calculateByState(String state);

    Integer deliveryDaysByState(String state);
}
