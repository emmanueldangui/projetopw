package br.edu.utfpr.pb.pw44s.server.service;

import br.edu.utfpr.pb.pw44s.server.dto.ShippingDTO;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.Map;

@Service
public class ShippingServiceImpl implements IShippingService {

    private static final BigDecimal[] VALUES = {
            new BigDecimal("15.00"),
            new BigDecimal("22.90"),
            new BigDecimal("29.90"),
            new BigDecimal("34.90"),
            new BigDecimal("44.90"),
            new BigDecimal("54.90")
    };

    private static final Integer[] DAYS = {2, 4, 5, 6, 8, 10};

    private final RestClient restClient = RestClient.create("https://viacep.com.br/ws");

    @Override
    public ShippingDTO calculate(String zipCode) {
        String cep = zipCode == null ? "" : zipCode.replaceAll("\\D", "");
        if (cep.length() != 8) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "CEP inválido");
        }

        Map<String, Object> data;
        try {
            data = restClient.get()
                    .uri("/{cep}/json/", cep)
                    .retrieve()
                    .body(new ParameterizedTypeReference<Map<String, Object>>() {});
        } catch (RestClientException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Não foi possível consultar o CEP");
        }

        if (data == null || data.containsKey("erro")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "CEP não encontrado");
        }

        String state = text(data, "uf");

        return ShippingDTO.builder()
                .zipCode(text(data, "cep"))
                .street(text(data, "logradouro"))
                .neighborhood(text(data, "bairro"))
                .city(text(data, "localidade"))
                .state(state)
                .value(calculateByState(state))
                .deliveryDays(deliveryDaysByState(state))
                .build();
    }

    @Override
    public BigDecimal calculateByState(String state) {
        return VALUES[region(state)];
    }

    @Override
    public Integer deliveryDaysByState(String state) {
        return DAYS[region(state)];
    }

    private int region(String state) {
        return switch (state == null ? "" : state.toUpperCase()) {
            case "PR" -> 0;
            case "SC", "RS" -> 1;
            case "SP", "RJ", "MG", "ES" -> 2;
            case "MS", "MT", "GO", "DF" -> 3;
            case "BA", "SE", "AL", "PE", "PB", "RN", "CE", "PI", "MA" -> 4;
            default -> 5;
        };
    }

    private String text(Map<String, Object> data, String key) {
        Object value = data.get(key);
        return value == null ? "" : value.toString();
    }
}
