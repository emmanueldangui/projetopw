package br.edu.utfpr.pb.pw44s.server.dto;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShippingDTO {

    private String zipCode;

    private String street;

    private String neighborhood;

    private String city;

    private String state;

    private BigDecimal value;

    private Integer deliveryDays;
}
