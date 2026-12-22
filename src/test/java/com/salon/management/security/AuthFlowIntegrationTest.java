package com.salon.management.security;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockCookie;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void clientRegistrationAndStylistManagementRespectAccountRoles() throws Exception {
        mockMvc.perform(get("/api/dashboard"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/services"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").isNotEmpty());
        mockMvc.perform(get("/api/public/stylists"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").isNotEmpty())
                .andExpect(jsonPath("$[0].email").doesNotExist());

        MvcResult registration = performWithCsrf(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Jamie Client","email":"jamie@example.com","password":"ClientPassword123!","phone":"555-0991"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("CLIENT"))
                .andReturn();

        long customerId = objectMapper.readTree(registration.getResponse().getContentAsString())
                .get("customerId").asLong();
        MockHttpSession clientSession = login("jamie@example.com", "ClientPassword123!");
        mockMvc.perform(get("/api/dashboard").session(clientSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.activeCustomers").value(1));
        mockMvc.perform(get("/api/products").session(clientSession))
                .andExpect(status().isForbidden());
        performWithCsrf(post("/api/services")
                        .session(clientSession)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Unauthorized service","category":"Hair","price":20.00,"durationMinutes":30}
                                """))
                .andExpect(status().isForbidden());

        long serviceId = objectMapper.readTree(mockMvc.perform(get("/api/services").session(clientSession))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString()).get(0).get("id").asLong();
        String startsAt = LocalDateTime.now().plusDays(7).withHour(10).withMinute(0).withSecond(0).withNano(0)
                .format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);
        JsonNode available = objectMapper.readTree(mockMvc.perform(get("/api/staff/available")
                        .session(clientSession).param("serviceId", Long.toString(serviceId)).param("startsAt", startsAt))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        long availableStylistId = available.get(0).get("id").asLong();
        MvcResult booking = performWithCsrf(post("/api/appointments")
                        .session(clientSession)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new Booking(customerId, availableStylistId, serviceId, startsAt))))
                .andExpect(status().isCreated())
                .andReturn();
        long appointmentId = objectMapper.readTree(booking.getResponse().getContentAsString()).get("id").asLong();
        JsonNode availabilityAfterBooking = objectMapper.readTree(mockMvc.perform(get("/api/staff/available")
                        .session(clientSession).param("serviceId", Long.toString(serviceId)).param("startsAt", startsAt))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        for (JsonNode stylist : availabilityAfterBooking) {
            org.junit.jupiter.api.Assertions.assertNotEquals(availableStylistId, stylist.get("id").asLong());
        }
        mockMvc.perform(get("/api/appointments").session(clientSession))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
        performWithCsrf(patch("/api/appointments/{id}/status", appointmentId)
                        .session(clientSession)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status":"CANCELLED"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        performWithCsrf(patch("/api/auth/password")
                        .session(clientSession)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"currentPassword":"ClientPassword123!","newPassword":"ClientPassword456!"}
                                """))
                .andExpect(status().isNoContent());
        performWithCsrf(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"jamie@example.com","password":"ClientPassword123!"}
                                """))
                .andExpect(status().isUnauthorized());
        login("jamie@example.com", "ClientPassword456!");

        MockHttpSession adminSession = login("test-owner@studiobelle.local", "TestAdminPass123!");
        MvcResult createdStylist = performWithCsrf(post("/api/admin/stylists")
                        .session(adminSession)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Taylor Stylist","specialty":"Color specialist","email":"taylor@example.com","password":"StylistPassword123!"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("STYLIST"))
                .andReturn();
        long createdStylistId = objectMapper.readTree(createdStylist.getResponse().getContentAsString())
                .get("staffId").asLong();

        MockHttpSession stylistSession = login("taylor@example.com", "StylistPassword123!");
        performWithCsrf(patch("/api/staff/me/availability")
                        .session(stylistSession)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"availability":"ON_LEAVE","note":"Taking a few days off"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availability").value("ON_LEAVE"));

        JsonNode availableAfterLeave = objectMapper.readTree(mockMvc.perform(get("/api/staff/available")
                        .session(clientSession).param("serviceId", Long.toString(serviceId)).param("startsAt", startsAt))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        for (JsonNode stylist : availableAfterLeave) {
            org.junit.jupiter.api.Assertions.assertNotEquals(createdStylistId, stylist.get("id").asLong());
        }

        performWithCsrf(post("/api/admin/stylists")
                        .session(clientSession)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Unauthorized","specialty":"Hair","email":"nope@example.com","password":"StylistPassword123!"}
                                """))
                .andExpect(status().isForbidden());
    }

    private MockHttpSession login(String email, String password) throws Exception {
        MvcResult result = performWithCsrf(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new Credentials(email, password))))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode profile = objectMapper.readTree(result.getResponse().getContentAsString());
        assertNotNull(profile.get("role"));
        return (MockHttpSession) result.getRequest().getSession(false);
    }

    private ResultActions performWithCsrf(MockHttpServletRequestBuilder request) throws Exception {
        MvcResult csrfResult = mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andReturn();
        String token = objectMapper.readTree(csrfResult.getResponse().getContentAsString()).get("token").asText();
        MockCookie cookie = new MockCookie("XSRF-TOKEN", token);
        return mockMvc.perform(request.cookie(cookie).header("X-XSRF-TOKEN", token));
    }

    private record Credentials(String email, String password) {
    }

    private record Booking(long customerId, long staffId, long serviceId, String startsAt) {
    }
}
